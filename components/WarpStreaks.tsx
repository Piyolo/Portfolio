"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Hyperspace streaks: line segments radiating past the camera. Their
 *  length and speed scale with scroll VELOCITY — flick a scroll wheel
 *  and the stars stretch into warp lines; at rest they drift slowly. */
export default function WarpStreaks({
  scrollRef,
}: {
  scrollRef: React.MutableRefObject<{ progress: number; vel: number; pointer: { x: number; y: number } }>;
}) {
  const group = useRef<THREE.Group>(null);
  const COUNT = 220;

  const geo = useMemo(() => {
    const positions = new Float32Array(COUNT * 2 * 3);
    const colors = new Float32Array(COUNT * 2 * 3);
    const cyan = new THREE.Color("#22D3EE");
    const violet = new THREE.Color("#A78BFA");
    for (let i = 0; i < COUNT; i++) {
      const r = 3 + Math.random() * 14;
      const theta = Math.random() * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const y = (Math.random() - 0.5) * 50;
      const z = -4 - Math.random() * 18;
      positions.set([x, y, z, x, y, z], i * 6);
      const c = Math.random() < 0.7 ? cyan : violet;
      colors.set([c.r, c.g, c.b, c.r, c.g, c.b], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useFrame((state, delta) => {
    const ss = scrollRef.current;
    if (!group.current) return;

    // Warp factor eases toward |velocity| — smooth stretch in/out.
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const speed = 0.4 + Math.min(Math.abs(ss.vel) * 60, 14);
    const stretch = 1 + Math.min(Math.abs(ss.vel) * 40, 26);

    for (let i = 0; i < COUNT; i++) {
      let y = pos.getY(i * 2) + delta * speed;
      if (y > 25) y = -25;
      const x0 = pos.getX(i * 2);
      const z0 = pos.getZ(i * 2);
      // Tail stretches along Y proportional to warp.
      pos.setY(i * 2, y);
      pos.setY(i * 2 + 1, y - 0.35 * stretch);
      pos.setX(i * 2 + 1, x0);
      pos.setZ(i * 2 + 1, z0);
    }
    pos.needsUpdate = true;

    group.current.position.x += (ss.pointer.x * 0.8 - group.current.position.x) * 0.03;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geo} frustumCulled={false}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
