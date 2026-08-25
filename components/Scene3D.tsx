"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

const Nebula = dynamic(() => import("./Nebula"), { ssr: false });
const MorphBlob = dynamic(() => import("./MorphBlob"), { ssr: false });
const WarpStreaks = dynamic(() => import("./WarpStreaks"), { ssr: false });

/** Shared scroll state — mutated by a passive listener, read inside
 *  useFrame. progress: 0..1 page scroll; vel: smoothed scroll velocity;
 *  pointer: -1..1 normalized cursor position. */
const scrollRef = {
  current: { progress: 0, vel: 0, pointer: { x: 0, y: 0 } },
};

if (typeof window !== "undefined") {
  let lastY = window.scrollY;
  let lastT = performance.now();
  let rawVel = 0;

  const onScroll = () => {
    const now = performance.now();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollRef.current.progress = max > 0 ? window.scrollY / max : 0;
    const dt = Math.max(now - lastT, 8);
    rawVel = (window.scrollY - lastY) / dt; // px per ms
    lastY = window.scrollY;
    lastT = now;
  };
  setInterval(() => {
    // Decay velocity toward zero so the blob/streaks calm down at rest.
    scrollRef.current.vel += (rawVel - scrollRef.current.vel) * 0.3;
    rawVel *= 0.7;
  }, 50);

  const onPointer = (e: PointerEvent) => {
    scrollRef.current.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    scrollRef.current.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  onScroll();
}

function CameraRig() {
  const { camera } = useThree();
  useFrame((_, delta) => {
    const ss = scrollRef.current;
    // Camera dives down the page and rolls slightly with velocity.
    camera.position.y += (-ss.progress * 20 - camera.position.y) * Math.min(delta * 4, 1);
    camera.rotation.z += (ss.vel * 1.2 - camera.rotation.z) * Math.min(delta * 3, 1);
    camera.position.x += (ss.pointer.x * 0.6 - camera.position.x) * 0.04;
    camera.lookAt(0, camera.position.y - 1.5, -4);
  });
  return null;
}

export default function Scene3D() {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 62 }}
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        style={{ background: "#05060E" }}
      >
        <CameraRig />
        <Nebula />
        <MorphBlob scrollRef={scrollRef} />
        <WarpStreaks scrollRef={scrollRef} />
      </Canvas>
    </div>
  );
}
