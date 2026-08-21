export default function Eyebrow({ label, title }: { label: string; title: string }) {
  return (
    <div className="mb-12">
      <p className="font-mono text-xs text-mint mb-3">
        <span className="text-muted">$</span> cd ./{label.toLowerCase().replace(/\s+/g, "-")}
      </p>
      <h2 className="font-mono text-2xl font-700 tracking-tight text-ink sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}
