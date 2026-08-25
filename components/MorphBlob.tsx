"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** The centerpiece: a wireframe icosphere whose vertices are displaced by
 *  3D simplex noise in the vertex shader — a living, breathing blob.
 *
 *  Scroll does three things to it:
 *   - amplitude of the distortion rises with scroll VELOCITY (fast scrolling
 *     visibly agitates the surface),
 *   - it morphs shape across sections,
 *   - its palette shifts cyan -> violet -> pink down the page.
 *  The pointer attracts/repels it subtly. */

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uAmp;       // distortion amplitude (scroll velocity driven)
  uniform vec2  uPointer;
  varying float vNoise;
  varying vec3  vPos;

  // Ashima 3D simplex noise (compact form)
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);
    const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));
    vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);
    vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);
    vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;
    vec3 x2=x0-i2+C.yyy;
    vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;
    vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);
    vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;
    vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);
    vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;
    vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
    vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);
    vec3 p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z);
    vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  void main() {
    float n = snoise(normalize(position) * 1.6 + uTime * 0.25);
    // Second octave for detail; uAmp swells with scroll velocity.
    float n2 = snoise(normalize(position) * 3.4 - uTime * 0.18) * 0.45;
    float displacement = (n + n2) * uAmp;

    vec3 newPos = position + normal * displacement;
    vNoise = n + n2;
    vPos = newPos;

    // Pointer influence: lean toward the cursor.
    newPos.xy += uPointer * 0.35;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPos, 1.0);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform float uScroll;
  uniform float uAmp;
  varying float vNoise;
  varying vec3  vPos;

  void main() {
    vec3 cyan   = vec3(0.13, 0.83, 0.93);
    vec3 violet = vec3(0.65, 0.55, 0.98);
    vec3 pink   = vec3(0.96, 0.45, 0.72);
    vec3 colA = mix(cyan, violet, clamp(uScroll * 2.0, 0.0, 1.0));
    vec3 colB = mix(violet, pink, clamp(uScroll * 2.0 - 1.0, 0.0, 1.0));

    // Color by displacement: crests glow hot, valleys sink dark.
    vec3 col = mix(colA, colB, vNoise * 0.5 + 0.5);
    col += pow(max(vNoise, 0.0), 2.0) * 0.35;

    // Fresnel-ish edge brightening using view-space position falloff.
    float fres = pow(1.0 - abs(normalize(vPos).z), 2.0);
    col += fres * colB * 0.6;

    gl_FragColor = vec4(col, 0.32 + abs(vNoise) * 0.3 + min(uAmp * 0.12, 0.25));
  }
`;

export default function MorphBlob({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<{ progress: number; vel: number; pointer: { x: number; y: number } }>;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const amp = useRef(0.35);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.35 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useFrame((state, delta) => {
    const ss = scrollRef.current;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uScroll.value = ss.progress;

    // Ease the amplitude toward base + velocity kick.
    const target = 0.35 + Math.min(Math.abs(ss.vel) * 14, 0.9);
    amp.current += (target - amp.current) * Math.min(delta * 4, 1);
    uniforms.uAmp.value = amp.current;

    uniforms.uPointer.value.set(ss.pointer.x, -ss.pointer.y);

    if (mesh.current) {
      mesh.current.rotation.y += delta * (0.12 + Math.abs(ss.vel) * 6);
      mesh.current.rotation.z += delta * 0.05;
      // Travels down/right across the page with scroll; scales down mid-page.
      mesh.current.position.x = Math.sin(ss.progress * Math.PI) * 3.2 + ss.pointer.x * 0.6;
      mesh.current.position.y = -ss.progress * 26;
      const s = 1.15 - Math.sin(ss.progress * Math.PI) * 0.35;
      mesh.current.scale.setScalar(s);
    }
  });

  return (
    <mesh ref={mesh} position={[2.6, 0, -2]}>
      <icosahedronGeometry args={[2.1, 48]} />
      <shaderMaterial
        vertexShader={vert}
        fragmentShader={frag}
        uniforms={uniforms}
        transparent
        wireframe
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
