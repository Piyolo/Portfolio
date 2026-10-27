"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PH_RINGS } from "@/lib/philippines";
import { IBAJAY_POINT, PH_BOUNDS, project } from "@/lib/phMap";

const LAND_DEPTH = 0.26;
const LAND_TONES = ["#FFFDF7", "#FAF3E6", "#F4EBDA", "#FFF8EC"];
const PANAY_TONE = "#F5B841";

/** Point-in-polygon, used to tint the island the marker sits on. */
function contains(ring: [number, number][], lon: number, lat: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

type DragState = {
  yaw: number;
  pitch: number;
  zoom: number;
  dragging: boolean;
  lastX: number;
  lastY: number;
  idleFor: number;
};

function MapRig({
  drag,
  labelRef,
}: {
  drag: React.MutableRefObject<DragState>;
  labelRef: React.RefObject<HTMLDivElement | null>;
}) {
  const group = useRef<THREE.Group>(null);
  const marker = useRef<THREE.Group>(null);
  const pulseA = useRef<THREE.Mesh>(null);
  const pulseB = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const world = useMemo(() => new THREE.Vector3(), []);

  const { geometries, materials } = useMemo(() => {
    const geoms = PH_RINGS.map((ring) => {
      const shape = new THREE.Shape();
      ring.forEach(([lon, lat], i) => {
        const { x, y } = project(lon, lat);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      });
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        depth: LAND_DEPTH,
        bevelEnabled: false,
        steps: 1,
      });
    });
    const side = new THREE.MeshStandardMaterial({ color: "#C9B48E", roughness: 1 });
    const mats = geoms.map((_, i) => {
      const isHome = contains(PH_RINGS[i], 122.127, 11.822);
      const top = new THREE.MeshStandardMaterial({
        color: isHome ? PANAY_TONE : LAND_TONES[i % LAND_TONES.length],
        roughness: 0.95,
      });
      return [top, side];
    });
    return { geometries: geoms, materials: mats };
  }, []);

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose());
      materials.flat().forEach((m) => m.dispose());
    },
    [geometries, materials],
  );

  useFrame((state, delta) => {
    const d = drag.current;
    if (!d.dragging) {
      d.idleFor += delta;
      if (d.idleFor > 2) d.yaw += delta * 0.12;
    }
    if (group.current) {
      group.current.rotation.y = d.yaw;
      group.current.rotation.x = d.pitch;
    }

    // Fit the archipelago to the canvas, whatever the card's aspect ratio.
    const cam = camera as THREE.OrthographicCamera;
    const fit = Math.min(size.width, size.height) / (Math.max(PH_BOUNDS.width, PH_BOUNDS.height) * 1.35);
    const nextZoom = fit * d.zoom;
    if (Math.abs(cam.zoom - nextZoom) > 0.01) {
      cam.zoom = nextZoom;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(0, 0, 0);

    const t = state.clock.elapsedTime;
    [pulseA, pulseB].forEach((ref, i) => {
      const mesh = ref.current;
      if (!mesh) return;
      const phase = ((t * 0.6 + i * 0.5) % 1 + 1) % 1;
      const scale = 1 + phase * 2.6;
      mesh.scale.setScalar(scale);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.55 * (1 - phase);
    });

    if (marker.current && labelRef.current) {
      marker.current.getWorldPosition(world);
      world.y += 0.85;
      world.project(camera);
      labelRef.current.style.left = `${(world.x * 0.5 + 0.5) * 100}%`;
      labelRef.current.style.top = `${(-world.y * 0.5 + 0.5) * 100}%`;
    }
  });

  return (
    <>
      <ambientLight intensity={1.15} />
      <directionalLight position={[5, 9, 6]} intensity={1.5} />
      <directionalLight position={[-6, 4, -5]} intensity={0.35} />

      <group ref={group}>
        {/* extruded land, laid flat: shape +Y (north) becomes -Z */}
        <group rotation={[-Math.PI / 2, 0, 0]}>
          {geometries.map((geometry, i) => (
            <mesh key={i} geometry={geometry} material={materials[i]} />
          ))}
        </group>

        <group
          ref={marker}
          position={[IBAJAY_POINT.x, LAND_DEPTH, -IBAJAY_POINT.y]}
        >
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.64, 10]} />
            <meshStandardMaterial color="#C7431F" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.16, 20, 16]} />
            <meshStandardMaterial color="#E4572E" roughness={0.45} />
          </mesh>
          {[pulseA, pulseB].map((ref, i) => (
            <mesh key={i} ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
              <ringGeometry args={[0.2, 0.25, 48]} />
              <meshBasicMaterial color="#E4572E" transparent opacity={0.5} side={THREE.DoubleSide} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <circleGeometry args={[0.19, 32]} />
            <meshBasicMaterial color="#C7431F" side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </>
  );
}

export default function PhilippinesScene() {
  const drag = useRef<DragState>({
    yaw: -0.35,
    pitch: 0.12,
    zoom: 1,
    dragging: false,
    lastX: 0,
    lastY: 0,
    idleFor: 0,
  });
  const labelRef = useRef<HTMLDivElement>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [zoom, setZoom] = useState(1);

  const nudgeZoom = (amount: number) => {
    const next = Math.min(2.2, Math.max(0.75, drag.current.zoom + amount));
    drag.current.zoom = next;
    setZoom(next);
  };

  return (
    <div
      className={`relative h-full w-full touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-coral ${
        grabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
      role="img"
      aria-label="Interactive 3D map of the Philippines with a marker on Ibajay, Aklan. Drag or use the arrow keys to rotate."
      tabIndex={0}
      data-zoom={zoom}
      onKeyDown={(e) => {
        const d = drag.current;
        const step = 0.18;
        if (e.key === "ArrowLeft") d.yaw -= step;
        else if (e.key === "ArrowRight") d.yaw += step;
        else if (e.key === "ArrowUp") d.pitch = Math.max(-0.4, d.pitch - step * 0.5);
        else if (e.key === "ArrowDown") d.pitch = Math.min(0.6, d.pitch + step * 0.5);
        else if (e.key === "+" || e.key === "=") nudgeZoom(0.2);
        else if (e.key === "-" || e.key === "_") nudgeZoom(-0.2);
        else return;
        d.idleFor = 0;
        e.preventDefault();
      }}
      onPointerDown={(e) => {
        const d = drag.current;
        d.dragging = true;
        d.lastX = e.clientX;
        d.lastY = e.clientY;
        d.idleFor = 0;
        setGrabbing(true);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d.dragging) return;
        d.yaw += (e.clientX - d.lastX) * 0.009;
        d.pitch = Math.min(0.6, Math.max(-0.4, d.pitch + (e.clientY - d.lastY) * 0.004));
        d.lastX = e.clientX;
        d.lastY = e.clientY;
      }}
      onPointerUp={(e) => {
        drag.current.dragging = false;
        drag.current.idleFor = 0;
        setGrabbing(false);
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      onPointerCancel={() => {
        drag.current.dragging = false;
        setGrabbing(false);
      }}
    >
      <Canvas
        orthographic
        dpr={[1, 1.75]}
        camera={{ position: [0, 7, 9], zoom: 40, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none" }}
      >
        <MapRig drag={drag} labelRef={labelRef} />
      </Canvas>

      <div
        ref={labelRef}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"
      >
        <span className="block whitespace-nowrap border-2 border-ink bg-chalk px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink shadow-sticker">
          I am here · Ibajay
        </span>
      </div>

      <div
        className="absolute bottom-3 right-3 flex gap-2"
        onPointerDown={(e) => e.stopPropagation()}
      >
        {[
          { label: "Zoom in", text: "+", amount: 0.2 },
          { label: "Zoom out", text: "−", amount: -0.2 },
        ].map((b) => (
          <button
            key={b.label}
            type="button"
            aria-label={b.label}
            onClick={() => nudgeZoom(b.amount)}
            className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-chalk font-mono text-sm font-bold text-ink shadow-sticker transition-transform hover:-translate-y-0.5 hover:bg-mustard hover:text-marker"
          >
            {b.text}
          </button>
        ))}
      </div>
    </div>
  );
}
