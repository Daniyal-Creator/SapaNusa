import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { UI_TEXT } from "@/lib/ui-text";
import {
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type OtherLanguage,
  type SpokenLanguage,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { FluencyPicker } from "./fluency-picker";
import { OtherLanguagesField } from "./other-languages-field";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.spoken;
const DEFAULT_FLUENCY: FluencyLevel = "conversational";
const LANGUAGE_CODES = Object.keys(
  SPOKEN_LANGUAGE_NAMES,
) as SpokenLanguageCode[];

type SpokenLanguagesStepProps = {
  languages: SpokenLanguage[];
  otherLanguages: OtherLanguage[];
  homeLanguage: SpokenLanguageCode | null;
  onChange: (languages: SpokenLanguage[]) => void;
  onOtherChange: (languages: OtherLanguage[]) => void;
  onNext: () => void;
};

export function SpokenLanguagesStep({
  languages,
  otherLanguages,
  homeLanguage,
  onChange,
  onOtherChange,
  onNext,
}: SpokenLanguagesStepProps) {
  const isSelected = (code: SpokenLanguageCode) =>
    languages.some((language) => language.code === code);
  const isHomeLanguageSelected = homeLanguage && isSelected(homeLanguage);
  const hasNoLanguage = languages.length === 0 && otherLanguages.length === 0;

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
      {isHomeLanguageSelected && (
        <p className="rounded-2xl bg-success-tint px-4 py-3 text-sm font-semibold text-success">
          {text.homeHint(SPOKEN_LANGUAGE_NAMES[homeLanguage])}
        </p>
      )}
      <OtherLanguagesField
        languages={otherLanguages}
        defaultFluency={DEFAULT_FLUENCY}
        onChange={onOtherChange}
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
      </OtherLanguagesField>

      {hasNoLanguage ? (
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
          {otherLanguages.map(({ name, fluency }) => (
            <li key={name}>
              <FluencyPicker
                languageName={name}
                value={fluency}
                onChange={(next) =>
                  onOtherChange(
                    otherLanguages.map((language) =>
                      language.name === name
                        ? { name, fluency: next }
                        : language,
                    ),
                  )
                }
                onRemove={() =>
                  onOtherChange(
                    otherLanguages.filter((language) => language.name !== name),
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}

      <Button onClick={onNext}>{UI_TEXT.onboarding.next}</Button>
    </div>
  );
}
