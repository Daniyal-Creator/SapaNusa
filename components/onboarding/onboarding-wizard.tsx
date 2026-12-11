"use client";

import { ChevronLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { completeOnboarding } from "@/app/onboarding/actions";
import { IconButton } from "@/components/ui/button";
import { LessonProgressBar } from "@/components/ui/progress-bar";
import type { LanguageCode } from "@/lib/languages";
import {
  applyHomeLanguage,
  findHomeLanguage,
} from "@/lib/regions/home-language";
import { UI_TEXT } from "@/lib/ui-text";
import { nicknameSchema } from "@/lib/validators/account";
import {
  originSchema,
  type OtherLanguage,
  type SpokenLanguage,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { OnboardingSuccess } from "./onboarding-success";
import { OriginStep, type OriginDraft, type OriginErrors } from "./origin-step";
import { SpokenLanguagesStep } from "./spoken-languages-step";
import { TargetLanguageStep, type SaveStatus } from "./target-language-step";

const text = UI_TEXT.onboarding;
const STEP_COUNT = text.stepNames.length;
const TARGET_STEP = STEP_COUNT - 1;

type OnboardingWizardProps = {
  // Nama dari Google untuk dipastikan pengguna; null bila nama panggilan tidak ditanyakan.
  googleNickname: string | null;
};

function validateOrigin(origin: OriginDraft) {
  const parsedOrigin = originSchema.safeParse(origin);
  const parsedNickname =
    origin.nickname === undefined
      ? null
      : nicknameSchema.safeParse(origin.nickname);
  const errors: OriginErrors = {
    ...(parsedOrigin.success
      ? {}
      : z.flattenError(parsedOrigin.error).fieldErrors),
    ...(parsedNickname && !parsedNickname.success
      ? { nickname: z.flattenError(parsedNickname.error).formErrors }
      : {}),
  };
  return { parsedOrigin, errors };
}

export function OnboardingWizard({ googleNickname }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [origin, setOrigin] = useState<OriginDraft>({
    province: "",
    regency: "",
    nickname: googleNickname ?? undefined,
  });
  const [originErrors, setOriginErrors] = useState<OriginErrors>({});
  const [spokenLanguages, setSpokenLanguages] = useState<SpokenLanguage[]>([]);
  const [otherLanguages, setOtherLanguages] = useState<OtherLanguage[]>([]);
  const [homeLanguage, setHomeLanguage] = useState<SpokenLanguageCode | null>(
    null,
  );
  const [targetLanguage, setTargetLanguage] = useState<LanguageCode | null>(
    null,
  );
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  function submitOrigin() {
    const { parsedOrigin, errors } = validateOrigin(origin);
    setOriginErrors(errors);
    if (!parsedOrigin.success || Object.keys(errors).length > 0) return;

    const nextHomeLanguage = findHomeLanguage(
      parsedOrigin.data.province,
      parsedOrigin.data.regency,
    );
    setSpokenLanguages(
      applyHomeLanguage(spokenLanguages, homeLanguage, nextHomeLanguage),
    );
    setHomeLanguage(nextHomeLanguage);
    setStep(1);
  }

  async function confirmTarget() {
    setSaveStatus("saving");
    const result = await completeOnboarding({
      ...origin,
      spokenLanguages,
      otherLanguages,
      targetLanguage,
    });
    setSaveStatus(result.ok ? "idle" : "failed");
    if (result.ok) setIsDone(true);
  }

  if (isDone && targetLanguage) {
    return (
      <OnboardingSuccess
        languageCode={targetLanguage}
        onChangeLanguage={() => setIsDone(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <IconButton
          label={text.back}
          onClick={() => setStep(step - 1)}
          disabled={step === 0}
        >
          <ChevronLeft />
        </IconButton>
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex justify-between text-sm font-bold text-muted">
            <span>{text.stepCounter(step + 1, STEP_COUNT)}</span>
            <span>{text.stepNames[step]}</span>
          </div>
          <LessonProgressBar
            answered={step + 1}
            total={STEP_COUNT}
            label={text.stepCounter(step + 1, STEP_COUNT)}
          />
        </div>
      </div>

      {step === 0 && (
        <FormStepWidth>
          <OriginStep
            origin={origin}
            errors={originErrors}
            onChange={setOrigin}
            onNext={submitOrigin}
          />
        </FormStepWidth>
      )}
      {step === 1 && (
        <FormStepWidth>
          <SpokenLanguagesStep
            languages={spokenLanguages}
            otherLanguages={otherLanguages}
            homeLanguage={homeLanguage}
            onChange={setSpokenLanguages}
            onOtherChange={setOtherLanguages}
            onNext={() => setStep(TARGET_STEP)}
          />
        </FormStepWidth>
      )}
      {step === TARGET_STEP && (
        <TargetLanguageStep
          selectedCode={targetLanguage}
          saveStatus={saveStatus}
          onSelect={setTargetLanguage}
          onConfirm={confirmTarget}
        />
      )}
    </div>
  );
}

// Langkah berisi form tetap sempit agar mudah dibaca; langkah peta memakai lebar kartu penuh.
function FormStepWidth({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-xl">{children}</div>;
}
