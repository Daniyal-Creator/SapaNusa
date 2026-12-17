import { Nusa } from "@/components/nusa/nusa";
import { Button } from "@/components/ui/button";
import type { LanguageCode } from "@/lib/languages";
import { formatMinutesSeconds } from "@/lib/time-format";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.matchmaking.search;
const RADAR_DELAYS_SECONDS = [0, 0.6, 1.2];

type SearchPanelProps = {
  languageCode: LanguageCode;
  description: string;
  elapsedMs: number;
  onCancel: () => void;
};

export function SearchPanel({
  languageCode,
  description,
  elapsedMs,
  onCancel,
}: SearchPanelProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="relative grid size-40 place-items-center">
        {RADAR_DELAYS_SECONDS.map((delay) => (
          <span
            key={delay}
            aria-hidden
            style={{ animationDelay: `${delay}s` }}
            className="absolute inset-6 rounded-full border-2 border-gold bg-gold/15 motion-safe:animate-ring motion-reduce:hidden"
          />
        ))}
        <Nusa outfit={languageCode} mood="think" className="relative w-24" />
      </div>
      <h2 className="text-2xl">{text.title}</h2>
      <p className="text-muted">{description}</p>
      <p className="flex flex-col">
        <span className="text-xs font-bold text-muted">{text.elapsed}</span>
        <span className="font-heading text-4xl font-extrabold text-primary-active">
          {formatMinutesSeconds(elapsedMs)}
        </span>
      </p>
      <Button variant="secondary" onClick={onCancel} className="w-full">
        {text.cancel}
      </Button>
    </div>
  );
}
