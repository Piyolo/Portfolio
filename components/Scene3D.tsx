"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Scroll progress (0..1 over the whole page) shared with the 3D scene
 *  without re-rendering React — the scene reads it inside useFrame. */
export const scrollState = { progress: 0, pointer: { x: 0, y: 0 } };

if (typeof window !== "undefined") {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollState.progress = max > 0 ? window.scrollY / max : 0;
  };
  const onPointer = (e: PointerEvent) => {
    scrollState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    scrollState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  onScroll();
}

function ParticleField() {
  const points = useRef<THREE.Points>(null);
  const count = 1400;

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cyan = new THREE.Color("#22D3EE");
    const violet = new THREE.Color("#A78BFA");
    const pink = new THREE.Color("#F472B6");
    for (let i = 0; i < count; i++) {
      // Spread particles in a tall volume so scrolling travels through them.
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
      const c = Math.random() < 0.6 ? cyan : Math.random() < 0.7 ? violet : pink;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    return { positions, colors };
  }, []);

  useFrame((state, delta) => {
    if (!points.current) return;
    // Scroll drives camera travel through the field; pointer adds parallax.
    points.current.rotation.y += delta * 0.02;
    const targetY = -scrollState.progress * 40;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.06;
    state.camera.position.x +=
      (scrollState.pointer.x * 1.2 - state.camera.position.x) * 0.04;
    state.camera.lookAt(0, state.camera.position.y - 2, 0);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function FloatingShapes() {
  const group = useRef<THREE.Group>(null);
  const ico = useRef<THREE.Mesh>(null);
  const torus = useRef<THREE.Mesh>(null);
  const octa = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.z = Math.sin(t * 0.15) * 0.1;
      // Shapes drift upward as you scroll, opposite the particle flow.
      group.current.position.y = scrollState.progress * 14;
    }
    if (ico.current) {
      ico.current.rotation.x += delta * 0.25;
      ico.current.rotation.y += delta * 0.35;
      ico.current.position.y = Math.sin(t * 0.6) * 0.6;
    }
    if (torus.current) {
      torus.current.rotation.x -= delta * 0.2;
      torus.current.rotation.z += delta * 0.15;
    }
    if (octa.current) {
      octa.current.rotation.y += delta * 0.4;
      octa.current.position.y = Math.cos(t * 0.5) * 0.8;
    }
    // Subtle whole-group parallax toward the pointer.
    if (group.current) {
      group.current.position.x +=
        (scrollState.pointer.x * 1.5 - group.current.position.x) * 0.03;
    }
  });

  return (
    <group ref={group}>
      <mesh ref={ico} position={[4.2, 1.5, -3]}>
        <icosahedronGeometry args={[1.4, 0]} />
        <meshStandardMaterial
          color="#22D3EE"
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>
      <mesh ref={torus} position={[-4.8, -2, -4]}>
        <torusGeometry args={[1.6, 0.4, 16, 48]} />
        <meshStandardMaterial
          color="#A78BFA"
          wireframe
          transparent
          opacity={0.35}
        />
      </mesh>
      <mesh ref={octa} position={[3.4, -6, -5]}>
        <octahedronGeometry args={[1.1, 0]} />
        <meshStandardMaterial
          color="#F472B6"
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>
      <pointLight position={[6, 4, 2]} intensity={30} color="#22D3EE" />
      <pointLight position={[-6, -4, 2]} intensity={30} color="#A78BFA" />
    </group>
  );
}

export default function Scene3D() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.4} />
        <ParticleField />
        <FloatingShapes />
        <fog attach="fog" args={["#05060E", 10, 26]} />
      </Canvas>
    </div>
  );
}
