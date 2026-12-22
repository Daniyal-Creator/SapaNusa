import { AlertCircle } from "lucide-react";
import type { LanguageCode } from "@/lib/languages";
import { hasCorrectedVersion, type Correction } from "@/lib/tutor/correction";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.tutor;

type CorrectionCardProps = {
  correction: Correction;
  languageCode: LanguageCode;
  className?: string;
};

export function CorrectionCard({
  correction,
  languageCode,
  className = "",
}: CorrectionCardProps) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl border-[1.5px] border-border-deco bg-card px-3 py-2.5 text-sm leading-relaxed ${className}`}
    >
      <p className="flex items-center gap-1.5 font-bold text-danger">
        <AlertCircle className="size-3.5" />
        {text.correction.count(correction.mistakes.length)}
      </p>
      <ul>
        {correction.mistakes.map((mistake) => (
          <li key={mistake.word}>
            <s lang={languageCode} className="text-danger">
              {mistake.word}
            </s>{" "}
            →{" "}
            <b lang={languageCode} className="text-success">
              {mistake.correction}
            </b>
            : {mistake.explanation}
          </li>
        ))}
      </ul>
      {hasCorrectedVersion(correction) && (
        <p className="text-muted">
          {text.correction.corrected}{" "}
          <i lang={languageCode}>{correction.correctedSentence}</i>
        </p>
      )}
    </div>
  );
}
