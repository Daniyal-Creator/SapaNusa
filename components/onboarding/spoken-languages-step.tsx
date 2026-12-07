import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { UI_TEXT } from "@/lib/ui-text";
import {
  FLUENCY_LEVELS,
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type SpokenLanguage,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.spoken;
const DEFAULT_FLUENCY: FluencyLevel = "conversational";
const LANGUAGE_CODES = Object.keys(
  SPOKEN_LANGUAGE_NAMES,
) as SpokenLanguageCode[];

type SpokenLanguagesStepProps = {
  languages: SpokenLanguage[];
  onChange: (languages: SpokenLanguage[]) => void;
  onNext: () => void;
};

export function SpokenLanguagesStep({
  languages,
  onChange,
  onNext,
}: SpokenLanguagesStepProps) {
  const isSelected = (code: SpokenLanguageCode) =>
    languages.some((language) => language.code === code);

  function toggle(code: SpokenLanguageCode) {
    onChange(
      isSelected(code)
        ? languages.filter((language) => language.code !== code)
        : [...languages, { code, fluency: DEFAULT_FLUENCY }],
    );
  }

  function setFluency(code: SpokenLanguageCode, fluency: FluencyLevel) {
    onChange(
      languages.map((language) =>
        language.code === code ? { code, fluency } : language,
      ),
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <StepHeading title={text.title} intro={text.intro} />
      <div
        role="group"
        aria-label={text.languagesLabel}
        className="flex flex-wrap gap-2"
      >
        {LANGUAGE_CODES.map((code) => (
          <Chip
            key={code}
            selected={isSelected(code)}
            onClick={() => toggle(code)}
          >
            {SPOKEN_LANGUAGE_NAMES[code]}
          </Chip>
        ))}
      </div>

      {languages.length === 0 ? (
        <p className="text-sm font-semibold text-muted">{text.noneSelected}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {languages.map(({ code, fluency }) => (
            <li key={code}>
              <FluencyPicker
                languageName={SPOKEN_LANGUAGE_NAMES[code]}
                value={fluency}
                onChange={(next) => setFluency(code, next)}
              />
            </li>
          ))}
        </ul>
      )}

      <Button onClick={onNext}>{UI_TEXT.onboarding.next}</Button>
    </div>
  );
}

type FluencyPickerProps = {
  languageName: string;
  value: FluencyLevel;
  onChange: (fluency: FluencyLevel) => void;
};

function FluencyPicker({ languageName, value, onChange }: FluencyPickerProps) {
  return (
    <fieldset className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[1.5px] border-border-deco bg-card px-4 py-3">
      <legend className="sr-only">{text.fluencyLabel(languageName)}</legend>
      <span aria-hidden="true" className="font-heading text-lg font-extrabold">
        {languageName}
      </span>
      <div className="flex rounded-full bg-surface-strong p-1">
        {FLUENCY_LEVELS.map((level) => (
          <label
            key={level}
            className="flex min-h-11 cursor-pointer items-center rounded-full px-3.5 text-sm font-bold text-primary has-checked:bg-primary has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-gold"
          >
            <input
              type="radio"
              name={`fluency-${languageName}`}
              value={level}
              checked={value === level}
              onChange={() => onChange(level)}
              className="sr-only"
            />
            {text.fluency[level]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
