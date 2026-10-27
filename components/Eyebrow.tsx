import { Doodle } from "./collage/CollageKit";
import { readableText } from "@/lib/color";

export default function Eyebrow({
  label,
  title,
  mark,
  accent = "#E4572E",
}: {
  label: string;
  title: string;
  /** word(s) to wrap in the highlighter mark */
  mark?: string;
  /** sticker color for the label */
  accent?: string;
}) {
  // Split the title so `mark` gets the highlighter treatment.
  const parts = mark ? title.split(mark) : [title];
  return (
    <div className="mb-14 max-w-3xl">
      <p
        className="mb-6 inline-block -rotate-1 border-[2.5px] border-chalk px-3.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.3em] shadow-sticker"
        style={{ backgroundColor: accent, color: readableText(accent) }}
      >
        {label}
      </p>
      <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-6xl">
        {mark && parts.length > 1 ? (
          <>
            {parts[0]}
            <span className="mark-mustard">{mark}</span>
            {parts.slice(1).join(mark)}
          </>
        ) : (
          title
        )}
      </h2>
      <Doodle
        kind="underline"
        className="mt-3 h-4 w-40"
        strokeWidth={2.4}
        style={{ color: accent }}
      />
    </div>
  );
}
