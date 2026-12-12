import { Chip } from "@/components/ui/chip";
import { Button } from "@/components/ui/button";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel;

type LanguagePickerProps = {
  languages: RegionalLanguage[];
  selectedLanguage: RegionalLanguage | null;
  onSelect: (language: RegionalLanguage) => void;
  onStart: () => void;
};

export function LanguagePicker({
  languages,
  selectedLanguage,
  onSelect,
  onStart,
}: LanguagePickerProps) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl md:text-4xl">{text.pickHeading}</h1>
        <p className="mx-auto max-w-lg leading-relaxed text-muted">
          {text.pickIntro}
        </p>
      </div>

      <div
        role="group"
        aria-label={text.languagesLabel}
        className="flex flex-wrap justify-center gap-2.5"
      >
        {languages.map((language) => (
          <Chip
            key={language.code}
            selected={language.code === selectedLanguage?.code}
            onClick={() => onSelect(language)}
          >
            {language.name}
            {language.mode === "full" && (
              <span className="rounded-full bg-page px-2 py-0.5 text-xs">
                {text.fullBadge}
              </span>
            )}
          </Chip>
        ))}
      </div>

      <Button
        disabled={!selectedLanguage}
        onClick={onStart}
        className="w-full self-center sm:w-auto"
      >
        {selectedLanguage ? text.start(selectedLanguage.name) : text.pickFirst}
      </Button>
    </section>
  );
}
