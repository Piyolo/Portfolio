import { Download } from "lucide-react";
import { RESUME_DOCX, RESUME_PDF } from "@/lib/resume";

const LINK =
  "group flex items-center justify-between gap-2 border-2 border-ink px-4 py-3 font-mono text-xs font-bold uppercase tracking-wide shadow-sticker transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-chalk";

export default function ResumeDownloads({
  stack = false,
  className = "",
}: {
  stack?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex gap-2 ${stack ? "flex-col" : "flex-wrap"} ${className}`}>
      <a
        href={RESUME_PDF}
        download="Piolo-Mangilog-Resume.pdf"
        className={`${LINK} ${stack ? "w-full" : ""} bg-coral text-marker hover:bg-mustard`}
      >
        Download PDF
        <Download
          size={15}
          aria-hidden="true"
          className="transition-transform group-hover:translate-y-0.5"
        />
      </a>
      <a
        href={RESUME_DOCX}
        download="Piolo-Mangilog-Resume.docx"
        className={`${LINK} ${stack ? "w-full" : ""} bg-chalk text-ink hover:bg-mustard hover:text-marker`}
      >
        Download DOCX
        <Download
          size={15}
          aria-hidden="true"
          className="transition-transform group-hover:translate-y-0.5"
        />
      </a>
    </div>
  );
}
