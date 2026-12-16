"use client";

import { useState } from "react";
import { SPOKEN_LANGUAGE_GROUPS } from "@/lib/spoken-language-groups";
import { UI_TEXT } from "@/lib/ui-text";
import {
  SPOKEN_LANGUAGE_NAMES,
  type FluencyLevel,
  type OtherLanguage,
  type SpokenLanguage,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { FluencyAccordion, type FluencyItem } from "./fluency-accordion";
import { ISLAND_TONES } from "./island-tones";
import { LanguageCard } from "./language-card";
import { NextStepButton } from "./next-step-button";
import { OtherLanguagesField } from "./other-languages-field";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.spoken;
const DEFAULT_FLUENCY: FluencyLevel = "conversational";

function otherLanguageKey(name: string) {
  return `lainnya:${name}`;
}

type SpokenLanguagesStepProps = {
  languages: SpokenLanguage[];
  otherLanguages: OtherLanguage[];
  homeLanguage: SpokenLanguageCode | null;
  onChange: (languages: SpokenLanguage[]) => void;
  onOtherChange: (languages: OtherLanguage[]) => void;
  /** Kolom bahasa Lainnya baru dibuka. */
  onOtherOpen: () => void;
  onNext: () => void;
};

export function SpokenLanguagesStep({
  languages,
  otherLanguages,
  homeLanguage,
  onChange,
  onOtherChange,
  onOtherOpen,
  onNext,
}: SpokenLanguagesStepProps) {
  // Bahasa asal dibuka lebih dulu karena Nusa sudah mencentangnya; bahasa yang baru ditambah ikut terbuka.
  const [openFluencyKey, setOpenFluencyKey] = useState<string | null>(
    homeLanguage ?? languages[0]?.code ?? null,
  );
  const isSelected = (code: SpokenLanguageCode) =>
    languages.some((language) => language.code === code);
  const isHomeLanguageSelected = homeLanguage && isSelected(homeLanguage);
  const knownCount = languages.length + otherLanguages.length;

  function toggle(code: SpokenLanguageCode) {
    if (!isSelected(code)) setOpenFluencyKey(code);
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

  function changeOtherLanguages(nextLanguages: OtherLanguage[]) {
    const added = nextLanguages.find(
      ({ name }) => !otherLanguages.some((language) => language.name === name),
    );
    if (added) setOpenFluencyKey(otherLanguageKey(added.name));
    onOtherChange(nextLanguages);
  }

  function setOtherFluency(name: string, fluency: FluencyLevel) {
    onOtherChange(
      otherLanguages.map((language) =>
        language.name === name ? { name, fluency } : language,
      ),
    );
  }

  const fluencyItems: FluencyItem[] = [
    ...languages.map(({ code, fluency }) => ({
      key: code,
      languageName: SPOKEN_LANGUAGE_NAMES[code],
      fluency,
      onChange: (next: FluencyLevel) => setFluency(code, next),
    })),
    ...otherLanguages.map(({ name, fluency }) => ({
      key: otherLanguageKey(name),
      languageName: name,
      fluency,
      onChange: (next: FluencyLevel) => setOtherFluency(name, next),
      onRemove: () =>
        onOtherChange(
          otherLanguages.filter((language) => language.name !== name),
        ),
    })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <StepHeading title={text.title} intro={text.intro} />
      {isHomeLanguageSelected && (
        <p className="rounded-2xl bg-success-tint px-4 py-3 text-sm font-semibold text-success">
          {text.homeHint(SPOKEN_LANGUAGE_NAMES[homeLanguage])}
        </p>
      )}
      <div
        role="group"
        aria-label={text.languagesLabel}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {SPOKEN_LANGUAGE_GROUPS.flatMap(({ island, codes }) =>
          codes.map((code) => (
            <LanguageCard
              key={code}
              name={SPOKEN_LANGUAGE_NAMES[code]}
              greeting={text.greetings[code]}
              selected={isSelected(code)}
              toneClassName={ISLAND_TONES[island].card}
              onToggle={() => toggle(code)}
            />
          )),
        )}
      </div>

      <OtherLanguagesField
        languages={otherLanguages}
        defaultFluency={DEFAULT_FLUENCY}
        onChange={changeOtherLanguages}
        onOpen={onOtherOpen}
      />

      <p
        aria-live="polite"
        className={
          knownCount === 0
            ? "text-sm font-semibold text-muted"
            : "self-start rounded-full bg-success-tint px-3 py-1 text-sm font-bold text-success"
        }
      >
        {knownCount === 0 ? text.noneSelected : text.knownCount(knownCount)}
      </p>
      <FluencyAccordion
        items={fluencyItems}
        openKey={openFluencyKey}
        onOpenChange={setOpenFluencyKey}
      />

      <NextStepButton onClick={onNext} />
    </div>
  );
}
