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
    <div className="relative overflow-hidden border-y border-line bg-coal/60 py-5">
      <div className="flex w-max animate-marquee items-center gap-10 pr-10">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-paper/45 transition-colors hover:text-gold">
              {t}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-pink/60" />
          </span>
        ))}
      </div>
      {/* edge fades */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent" />
    </div>
  );
}
