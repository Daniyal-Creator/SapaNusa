"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { completeOnboarding } from "@/app/onboarding/actions";
import { useMascotReaction } from "@/hooks/use-mascot-reaction";
import { HOME_PATH } from "@/lib/auth-paths";
import { getOutfitForProvince } from "@/lib/nusa-outfit";
import {
  describeLanguagesChange,
  describeOriginChange,
  type StepDirection,
} from "@/lib/onboarding-mascot";
import {
  buildLanguageProfile,
  describeOriginPlace,
  listKnownLanguages,
} from "@/lib/onboarding-profile";
import { showNavigationLoaderFor } from "@/lib/page-transition-store";
import type { FullModeLanguage } from "@/lib/map/regional-languages";
import { findPreferredLanguage } from "@/lib/preferred-language";
import {
  applyHomeLanguage,
  findHomeLanguage,
} from "@/lib/regions/home-language";
import {
  findLearnableLanguage,
  findOriginLanguage,
  pickLanguage,
  type TargetPick,
} from "@/lib/target-pick";
import { UI_TEXT } from "@/lib/ui-text";
import { nicknameSchema } from "@/lib/validators/account";
import {
  originSchema,
  type OtherLanguage,
  type SpokenLanguage,
  type SpokenLanguageCode,
} from "@/lib/validators/onboarding";
import { ConfettiBurst } from "./confetti-burst";
import { LanguageProfileCard } from "./language-profile-card";
import { OnboardingMascot } from "./onboarding-mascot";
import { OnboardingStepHeader } from "./onboarding-step-header";
import { OnboardingSuccess } from "./onboarding-success";
import { OriginStep, type OriginDraft, type OriginErrors } from "./origin-step";
import { SpokenLanguagesStep } from "./spoken-languages-step";
import { TargetLanguageStep, type SaveStatus } from "./target-language-step";

const text = UI_TEXT.onboarding;
const STEP_COUNT = text.stepNames.length;
const TARGET_STEP = STEP_COUNT - 1;
const FIRST_STEP = 0;
const SPOKEN_STEP = 1;
const CARD_CLASS = "card w-full bg-page p-5 md:p-8";
// Di layar lebar form mengisi separuh kanan layar dari atas ke bawah, jadi kartunya dilepas.
const FORM_PANEL_CLASS = `${CARD_CLASS} flex flex-col lg:min-h-dvh lg:rounded-none lg:border-0 lg:bg-card lg:px-12 lg:py-10 lg:shadow-none`;
// Langkah berisi form sempit dan ditaruh di tengah panel; langkah peta lebih lebar dan mulai dari atas
// supaya petanya tidak terpotong.
const FORM_COLUMN_CLASS = "lg:my-auto lg:max-w-xl";
const MAP_COLUMN_CLASS = "lg:max-w-4xl";
const STEP_ENTER_CLASSES: Record<StepDirection, string> = {
  forward: "motion-safe:animate-step-in-forward",
  back: "motion-safe:animate-step-in-back",
};

type OnboardingWizardProps = {
  /** Bahasa yang diklik di peta landing sebelum daftar; sudah dicek di server. */
  preferredLanguageCode?: string;
  // Nama dari Google untuk dipastikan pengguna; null bila nama panggilan tidak ditanyakan.
  googleNickname: string | null;
  /** Room dari Tautan Room yang dibuka sebelum mendaftar; null bila tidak ada. */
  roomPath: string | null;
};

function describeTargetName(pick: TargetPick | null): string | null {
  if (!pick) return null;
  return pick.kind === "language" ? pick.language.name : pick.provinceName;
}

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

export function OnboardingWizard({
  preferredLanguageCode,
  googleNickname,
  roomPath,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(FIRST_STEP);
  const [stepDirection, setStepDirection] = useState<StepDirection>("forward");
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
  const [targetPick, setTargetPick] = useState<TargetPick | null>(() => {
    const preferred = findPreferredLanguage(preferredLanguageCode);
    return preferred ? pickLanguage(preferred) : null;
  });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const mascot = useMascotReaction({
    kind: "step-entered",
    stepIndex: FIRST_STEP,
    direction: "forward",
  });

  const nusaOutfit = getOutfitForProvince(origin.province);

  function goToStep(nextStep: number) {
    const direction = nextStep > step ? "forward" : "back";
    setStepDirection(direction);
    setStep(nextStep);
    mascot.react({ kind: "step-entered", stepIndex: nextStep, direction });
  }

  function leaveToHome() {
    showNavigationLoaderFor(HOME_PATH);
    router.push(HOME_PATH);
  }

  function changeOrigin(nextOrigin: OriginDraft) {
    mascot.react(describeOriginChange(origin, nextOrigin));
    setOrigin(nextOrigin);
  }

  function changeSpokenLanguages(nextLanguages: SpokenLanguage[]) {
    mascot.react(
      describeLanguagesChange(
        listKnownLanguages(spokenLanguages, otherLanguages),
        listKnownLanguages(nextLanguages, otherLanguages),
      ),
    );
    setSpokenLanguages(nextLanguages);
  }

  function changeOtherLanguages(nextLanguages: OtherLanguage[]) {
    mascot.react(
      describeLanguagesChange(
        listKnownLanguages(spokenLanguages, otherLanguages),
        listKnownLanguages(spokenLanguages, nextLanguages),
      ),
    );
    setOtherLanguages(nextLanguages);
  }

  function submitOrigin() {
    const { parsedOrigin, errors } = validateOrigin(origin);
    setOriginErrors(errors);
    if (!parsedOrigin.success || Object.keys(errors).length > 0) {
      mascot.react({ kind: "origin-missing" });
      return;
    }

    const nextHomeLanguage = findHomeLanguage(
      parsedOrigin.data.province,
      parsedOrigin.data.regency,
    );
    setSpokenLanguages(
      applyHomeLanguage(spokenLanguages, homeLanguage, nextHomeLanguage),
    );
    setHomeLanguage(nextHomeLanguage);
    goToStep(SPOKEN_STEP);
  }

  async function confirmTarget(language: FullModeLanguage) {
    setSaveStatus("saving");
    mascot.react({ kind: "save-started" });
    const result = await completeOnboarding({
      ...origin,
      spokenLanguages,
      otherLanguages,
      targetLanguage: language.code,
    });
    setSaveStatus(result.ok ? "idle" : "failed");
    if (result.ok) setIsDone(true);
    else mascot.react({ kind: "save-failed" });
  }

  const learnableTarget = findLearnableLanguage(targetPick);
  const profileRows = buildLanguageProfile({
    ...origin,
    knownLanguages: listKnownLanguages(spokenLanguages, otherLanguages),
    targetLanguageName: describeTargetName(targetPick),
  });

  if (isDone && learnableTarget) {
    return (
      <div className={`${CARD_CLASS} mx-auto max-w-5xl lg:my-10`}>
        <OnboardingSuccess
          languageCode={learnableTarget.code}
          outfit={nusaOutfit}
          profileRows={profileRows}
          roomPath={roomPath}
          onChangeLanguage={() => setIsDone(false)}
        />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col gap-4 lg:grid lg:grid-cols-[9fr_11fr] lg:items-start lg:gap-0">
      {mascot.reaction.celebrate && <ConfettiBurst key={mascot.reactionKey} />}
      <OnboardingMascot
        outfit={nusaOutfit}
        reaction={mascot.reaction}
        reactionKey={mascot.reactionKey}
      />
      <div className={`${FORM_PANEL_CLASS} min-w-0`}>
        <div
          className={`mx-auto flex w-full flex-col gap-6 ${step === TARGET_STEP ? MAP_COLUMN_CLASS : FORM_COLUMN_CLASS}`}
        >
          <OnboardingStepHeader
            stepIndex={step}
            stepCount={STEP_COUNT}
            onBack={() =>
              step === FIRST_STEP ? leaveToHome() : goToStep(step - 1)
            }
          />
          {/* Lapisan sendiri di atas kartu profil supaya daftar pilihan kota tidak tertimpa animasinya. */}
          <div
            key={step}
            className={`relative z-10 ${STEP_ENTER_CLASSES[stepDirection]}`}
          >
            {step === FIRST_STEP && (
              <OriginStep
                origin={origin}
                errors={originErrors}
                onChange={changeOrigin}
                onNext={submitOrigin}
              />
            )}
            {step === SPOKEN_STEP && (
              <SpokenLanguagesStep
                languages={spokenLanguages}
                otherLanguages={otherLanguages}
                homeLanguage={homeLanguage}
                onChange={changeSpokenLanguages}
                onOtherChange={changeOtherLanguages}
                onOtherOpen={() =>
                  mascot.react({ kind: "other-language-opened" })
                }
                onNext={() => goToStep(TARGET_STEP)}
              />
            )}
            {step === TARGET_STEP && (
              <TargetLanguageStep
                pick={targetPick}
                originLanguage={findOriginLanguage(
                  origin.province,
                  origin.regency,
                )}
                originPlace={describeOriginPlace(origin)}
                saveStatus={saveStatus}
                onPick={setTargetPick}
                onConfirm={confirmTarget}
                onMascotEvent={mascot.react}
              />
            )}
          </div>
          <LanguageProfileCard rows={profileRows} />
        </div>
      </div>
    </div>
  );
}
