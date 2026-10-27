import { Scissors } from "lucide-react";
import { Doodle } from "./collage/CollageKit";

const TECH = [
  "Flutter",
  "FastAPI",
  "PostgreSQL",
  "React",
  "TypeScript",
  "TensorFlow Lite",
  "YOLO",
  "WebSockets",
  "Docker",
  "MediaPipe",
  "Kotlin",
  "Python",
];

export default function TechTicker() {
  const row = [...TECH, ...TECH];
  return (
    <div className="relative overflow-hidden border-y-2 border-dashed border-marker/20 bg-mustard pt-2.5 pb-9">
      <div className="flex w-max animate-marquee items-center gap-10 pr-10">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-marker/75 transition-colors hover:text-marker">
              {t}
            </span>
            <Doodle kind="star" filled className="h-3.5 w-3.5 text-marker/45" />
          </span>
        ))}
      </div>
      {/* scissors + edge fades */}
      <Scissors className="absolute left-3 top-[13px] h-4 w-4 text-marker/50" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-mustard to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-mustard to-transparent" />
    </div>
  );
}
