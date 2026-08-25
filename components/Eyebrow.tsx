export default function Eyebrow({
  label,
  title,
  accent,
}: {
  label: string;
  title: string;
  accent?: string;
}) {
  return (
    <div className="mb-12">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-cyan mb-3">
        {label}
      </p>
      <h2 className="font-display text-3xl font-700 tracking-tight sm:text-4xl lg:text-5xl">
        {title}{" "}
        {accent && <span className="text-gradient">{accent}</span>}
      </h2>
    </div>
  );
}
