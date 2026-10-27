"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useScroll } from "framer-motion";
import * as THREE from "three";
import { workSlugs, accentBySlug } from "@/lib/work";

const N = workSlugs.length;
const palette = workSlugs.map((s) => new THREE.Color(accentBySlug[s]));

const terrainVert = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.y += sin(p.x * 0.24 + uTime * 0.55) * 1.15
         + cos(p.z * 0.16 + uTime * 0.4) * 0.95
         + sin((p.x + p.z) * 0.09 + uTime * 0.22) * 0.7;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (14.0 / -mv.z);
    vFade = smoothstep(46.0, 6.0, -mv.z);
  }
`;

const terrainFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float disc = smoothstep(0.5, 0.18, d);
    gl_FragColor = vec4(uColor, disc * vFade * 0.85);
  }
`;

function ParticleTerrain({ color }: { color: React.MutableRefObject<THREE.Color> }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const cols = 150;
    const rows = 80;
    const positions = new Float32Array(cols * rows * 3);
    let k = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        positions[k++] = (c / (cols - 1) - 0.5) * 70;
        positions[k++] = 0;
        positions[k++] = (r / (rows - 1) - 0.5) * 80 - 8;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 2.4 },
      uColor: { value: new THREE.Color(accentBySlug[workSlugs[0]]) },
    }),
    []
  );

  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    (mat.current?.uniforms.uColor.value as THREE.Color)?.copy(color.current);
  });

  return (
    <points geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={terrainVert}
        fragmentShader={terrainFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Solid glass-like monoliths drifting at different depths. */
function Monoliths({ color }: { color: React.MutableRefObject<THREE.Color> }) {
  const group = useRef<THREE.Group>(null);
  const meshes = useRef<THREE.Mesh[]>([]);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.05) * 0.12;
      group.current.position.y = Math.sin(t * 0.35) * 0.18;
    }
    meshes.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.x += delta * 0.14 * (i % 2 === 0 ? 1 : -1);
      m.rotation.y += delta * 0.1;
      m.position.y += Math.sin(t * (0.5 + i * 0.12)) * delta * 0.16;
    });
    meshes.current.forEach((m) => {
      const mat = m?.material as THREE.MeshStandardMaterial;
      if (mat) {
        mat.color.lerp(color.current, 0.02);
        mat.emissive.lerp(color.current, 0.02);
      }
    });
  });
  const spots: [number, number, number, number][] = [
    [-5.2, 1.8, -3, 1.05],
    [5.4, -0.6, -4.5, 1.3],
    [3.2, 2.6, -7, 0.8],
    [-3.4, -2.4, -5.5, 0.65],
  ];
  return (
    <group ref={group}>
      {spots.map(([x, y, z, s], i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) meshes.current[i] = el; }}
          position={[x, y, z]}
          scale={s}
        >
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={accentBySlug[workSlugs[0]]}
            emissive={accentBySlug[workSlugs[0]]}
            emissiveIntensity={0.32}
            metalness={0.85}
            roughness={0.18}
            flatShading
            transparent
            opacity={0.92}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Persistent cinematic scene: fly over a glowing particle terrain as you scroll. */
function SceneRig({ reduced, mobile }: { reduced: boolean; mobile: boolean }) {
  const { scrollYProgress } = useScroll();
  const pointer = useMemo(() => ({ x: 0, y: 0 }), []);
  const accentColor = useRef(new THREE.Color(accentBySlug[workSlugs[0]]));

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [pointer]);

  useFrame((state, delta) => {
    const p = scrollYProgress.get();
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const cam = state.camera;

    // fly forward through the whole page
    const targetZ = 9.5 - p * 13.5;
    cam.position.z = THREE.MathUtils.damp(cam.position.z, targetZ, 2.6, d);
    cam.position.x = THREE.MathUtils.damp(cam.position.x, pointer.x * 0.9, 2.2, d);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, 2.6 - pointer.y * 0.6 + Math.sin(t * 0.3) * 0.15, 2.2, d);
    cam.lookAt(cam.position.x * 0.4, 0.4, cam.position.z - 9);

    // accent follows the active project
    const idx = Math.min(N - 1, Math.round(p * (N - 1)));
    accentColor.current.lerp(palette[idx], 1 - Math.exp(-3.5 * d));
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[8, 6, 4]} intensity={30} color="#ffffff" />
      <pointLight position={[-8, -2, 2]} intensity={18} color="#E93A7D" />
      <ParticleTerrain color={accentColor} />
      {!mobile && <Monoliths color={accentColor} />}
    </>
  );
}

export default function FixedScene() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.innerWidth < 768;
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 2.6, 9.5], fov: 55 }}
        dpr={mobile ? 1 : [1, 1.6]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <SceneRig reduced={reduced} mobile={mobile} />
      </Canvas>
    </div>
  );
}
