import { useEffect, useRef } from "react";
import type { TranscriptLine } from "@/hooks/use-roleplay-session";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const TRANSCRIPT_HEADING_ID = "roleplay-transcript-heading";

type TranscriptListProps = {
  lines: TranscriptLine[];
  partnerName: string;
  languageCode: LanguageCode;
  intro: string;
};

export function TranscriptList({
  lines,
  partnerName,
  languageCode,
  intro,
}: TranscriptListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  return (
    <section
      aria-labelledby={TRANSCRIPT_HEADING_ID}
      data-guide-target="session-transcript"
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto"
    >
      <h2 id={TRANSCRIPT_HEADING_ID} className="sr-only">
        {UI_TEXT.roleplay.transcriptHeading}
      </h2>
      <p className="self-center rounded-full bg-surface-strong px-3 py-1 text-center text-xs font-bold text-muted">
        {intro}
      </p>
      <ol aria-live="polite" className="flex flex-col gap-2">
        {lines.map((line) => {
          const isOwn = line.speaker === "self";
          return (
            <li
              key={line.id}
              className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}
            >
              <span className="mx-1.5 mb-0.5 text-xs font-extrabold text-muted">
                {isOwn ? UI_TEXT.roleplay.you : partnerName}
              </span>
              <p
                lang={languageCode}
                className={`max-w-[84%] px-3 py-2 text-sm ${isOwn ? "rounded-[16px_16px_4px_16px] bg-primary text-page" : "rounded-[16px_16px_16px_4px] border-[1.5px] border-border-deco bg-surface"}`}
              >
                {line.text}
              </p>
            </li>
          );
        })}
      </ol>
      <div ref={endRef} />
    </section>
  );
}
