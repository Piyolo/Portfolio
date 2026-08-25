"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Fullscreen animated nebula — custom fragment shader, no textures.
 *  Layered FBM noise drifting over time; scroll shifts the hue palette
 *  and pushes the clouds past the camera. Rendered on a plane behind
 *  everything inside the main Canvas. */
export const nebulaUniforms = {
  uTime: { value: 0 },
  uScroll: { value: 0 },
  uPointer: { value: new THREE.Vector2(0, 0) },
};

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  // Hash + value noise + FBM
  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.55;
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p = p * 2.1 + vec2(17.3, 9.1);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = 1.7;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Pointer parallax + slow drift + scroll push
    vec2 q = p * 2.6 + uPointer * 0.35;
    float t = uTime * 0.05;
    float s = uScroll;

    float n1 = fbm(q + vec2(t, -t * 0.6 + s * 1.8));
    float n2 = fbm(q * 1.8 + vec2(-t * 0.7, t * 0.4 - s * 2.6) + n1);
    float clouds = smoothstep(0.35, 1.05, n1 * 0.75 + n2 * 0.65);

    // Palette shifts across the page: cyan -> violet -> pink
    vec3 cyan   = vec3(0.05, 0.75, 0.95);
    vec3 violet = vec3(0.62, 0.45, 0.98);
    vec3 pink   = vec3(0.95, 0.42, 0.68);
    vec3 colA = mix(cyan, violet, clamp(s * 2.0, 0.0, 1.0));
    vec3 colB = mix(violet, pink, clamp(s * 2.0 - 1.0, 0.0, 1.0));
    vec3 tint = mix(colA, colB, n2);

    vec3 base = vec3(0.02, 0.024, 0.06); // deep space navy
    vec3 col = base + tint * clouds * 0.38;

    // Star sparkle layer
    vec2 sp = uv * vec2(160.0 * aspect, 90.0);
    float star = step(0.9985, hash(floor(sp)));
    float twinkle = 0.5 + 0.5 * sin(uTime * 2.5 + hash(floor(sp)) * 40.0);
    col += star * twinkle * 0.55 * smoothstep(0.2, 1.0, n1);

    // Vignette
    float vig = smoothstep(1.15, 0.35, length(p));
    col *= mix(0.75, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function Nebula() {
  const mat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state) => {
    const u = uniforms;
    u.uTime.value = state.clock.elapsedTime;
    // Imported lazily to avoid a circular import with Scene3D's scrollState.
    const ss = (window as any).__portfolioScroll ?? { progress: 0, pointer: { x: 0, y: 0 } };
    u.uScroll.value = ss.progress;
    u.uPointer.value.set(ss.pointer.x * 0.5, -ss.pointer.y * 0.5);
    if (mat.current) mat.current.uniformsNeedUpdate = true;
  });

  return (
    <mesh position={[0, 0, -12]} frustumCulled={false}>
      <planeGeometry args={[64, 36]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  );
}
