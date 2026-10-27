"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { useInView } from "@/lib/useInView";
import PhilippinesStatic from "./PhilippinesStatic";

const VIEWPORT = { rootMargin: "400px" };

const Scene = dynamic(() => import("./PhilippinesScene"), {
  ssr: false,
  loading: () => <PhilippinesStatic />,
});

/**
 * The contact page's 3D Philippines. WebGL only loads once the card is near
 * the viewport; reduced motion gets the flat paper version instead.
 */
export default function PhilippinesMap() {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>(VIEWPORT);

  return (
    <div ref={ref} className="relative h-[380px] w-full sm:h-[480px] lg:h-[560px]">
      {reduced ? <PhilippinesStatic /> : inView ? <Scene /> : <PhilippinesStatic />}
    </div>
  );
}
