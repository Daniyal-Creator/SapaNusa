import type { IslandGroup } from "@/lib/spoken-language-groups";
import { UI_TEXT } from "@/lib/ui-text";
import {
  SPOKEN_LANGUAGE_NAMES,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { ISLAND_TONES } from "./island-tones";
import { LanguageCard } from "./language-card";

const text = UI_TEXT.onboarding.spoken;

type LanguageIslandGroupProps = {
  island: IslandGroup;
  codes: SpokenLanguageCode[];
  isSelected: (code: SpokenLanguageCode) => boolean;
  onToggleLanguage: (code: SpokenLanguageCode) => void;
};

// Kartu bahasa dikelompokkan per pulau dengan warna pulaunya, supaya mudah dicari.
export function LanguageIslandGroup({
  island,
  codes,
  isSelected,
  onToggleLanguage,
}: LanguageIslandGroupProps) {
  const tone = ISLAND_TONES[island];
  return (
    <div className="flex flex-col gap-2">
      <h3 className="flex items-center gap-2 text-sm font-bold text-muted">
        <span
          aria-hidden="true"
          className={`size-2.5 shrink-0 rounded-full ${tone.dot}`}
        />
        {text.islands[island]}
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {codes.map((code) => (
          <LanguageCard
            key={code}
            name={SPOKEN_LANGUAGE_NAMES[code]}
            greeting={text.greetings[code]}
            selected={isSelected(code)}
            toneClassName={tone.card}
            onToggle={() => onToggleLanguage(code)}
          />
        ))}
      </div>
    </div>
  );
}
