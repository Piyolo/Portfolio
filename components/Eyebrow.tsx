import Reveal from "./Reveal";

export default function Eyebrow({
  label,
  title,
  mark,
  dark = false,
}: {
  label: string;
  title: string;
  /** word(s) to wrap in the gold highlighter mark */
  mark?: string;
  /** true when the section sits on a light band */
  dark?: boolean;
}) {
  // Split the title so `mark` gets the highlighter treatment.
  const parts = mark ? title.split(mark) : [title];
  return (
    <div className="mb-14 max-w-3xl">
      <p
        className={`mb-4 font-mono text-[11px] uppercase tracking-[0.35em] ${
          dark ? "text-pink" : "text-gold"
        }`}
      >
        {label}
      </p>
      <h2
        className={`text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl ${
          dark ? "text-ink" : "text-chalk"
        }`}
      >
        {mark && parts.length > 1 ? (
          <>
            {parts[0]}
            <span className={dark ? "mark-pink" : "mark-gold"}>{mark}</span>
            {parts.slice(1).join(mark)}
          </>
        ) : (
          title
        )}
      </h2>
    </div>
  );
}
