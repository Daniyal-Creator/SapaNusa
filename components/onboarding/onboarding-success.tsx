"use client";

import { Volume2 } from "lucide-react";
import Link from "next/link";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { Button, buttonClassName } from "@/components/ui/button";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { buildProfileSpeech, type ProfileRow } from "@/lib/onboarding-profile";
import { UI_TEXT } from "@/lib/ui-text";
import { ConfettiBurst } from "./confetti-burst";
import { LanguageProfileCard } from "./language-profile-card";

const text = UI_TEXT.onboarding.success;
const profileText = UI_TEXT.onboarding.profile;
// Selama suara diputar mulut Nusa terus bergerak; berhenti saat suaranya selesai.
const TALK_UNTIL_STOPPED_MS = Number.POSITIVE_INFINITY;
const FIRST_ORDER = 1;

type OnboardingSuccessProps = {
  languageCode: LanguageCode;
  /** Nusa tetap memakai busana daerah asal pengguna sampai akhir. */
  outfit: NusaOutfit;
  /** Ringkasan pilihan selama onboarding, ditampilkan sekali lagi sebelum mulai belajar. */
  profileRows: ProfileRow[];
  /** Teman yang datang lewat Tautan Room langsung diantar ke Room itu, bukan ke Pelajaran pertama. */
  roomPath: string | null;
  onChangeLanguage: () => void;
};

export function OnboardingSuccess({
  languageCode,
  outfit,
  profileRows,
  roomPath,
  onChangeLanguage,
}: OnboardingSuccessProps) {
  const unitId = buildUnitId(languageCode, FIRST_ORDER);
  const firstLessonHref = `/belajar/${unitId}/${buildLessonId(unitId, FIRST_ORDER)}`;
  const playback = useSpeechPlayback();
  const isReading = playback.isBusy;

  function readProfile() {
    playback.play({
      text: buildProfileSpeech(profileRows),
      languageCode,
      rate: "normal",
    });
  }

  return (
    <div className="relative flex flex-col items-center gap-3 text-center">
      <ConfettiBurst />
      <ExpressiveNusa
        outfit={outfit}
        pose="jumping"
        reactionKey={playback.status}
        talkDurationMs={
          playback.status === "playing" ? TALK_UNTIL_STOPPED_MS : 0
        }
        className="w-36 md:w-44"
      />
      <h1 className="text-3xl">{text.title}</h1>
      <p className="max-w-sm text-muted">
        {text.body(LANGUAGE_NAMES[languageCode])}
      </p>
      <LanguageProfileCard
        rows={profileRows}
        className="w-full max-w-sm text-left"
      />
      <Button
        variant="secondary"
        onClick={readProfile}
        disabled={isReading}
        className="w-full max-w-sm"
      >
        <Volume2 aria-hidden="true" className="size-5" />
        {isReading ? profileText.listening : profileText.listen}
      </Button>
      {playback.status === "failed" && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {profileText.listenFailed}
        </p>
      )}
      <Link
        href={roomPath ?? firstLessonHref}
        className={buttonClassName("primary", "w-full max-w-sm")}
      >
        {roomPath ? text.joinRoom : text.start}
      </Link>
      <button
        type="button"
        onClick={onChangeLanguage}
        className="min-h-11 font-bold text-muted underline hover:text-heading"
      >
        {text.change}
      </button>
    </div>
  );
}
