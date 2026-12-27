"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { finishPracticeSession } from "@/app/latihan-ai/actions";
import { StatusMessage } from "@/components/shell/status-message";
import { Button, buttonClassName } from "@/components/ui/button";
import { useSubmitOnce } from "@/hooks/use-submit-once";
import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { getSummaryPose } from "@/lib/tutor/practice-mascot";
import {
  TASKS_PER_SESSION,
  type PracticeSession,
} from "@/lib/tutor/practice-session";
import type { PracticeStory } from "@/lib/tutor/practice-story";
import type { SpokenLine } from "@/lib/tutor/tutor-turn";
import { UI_TEXT } from "@/lib/ui-text";
import { MIN_AI_PRACTICE_TASKS } from "@/lib/xp";
import { CorrectionCard } from "./correction-card";
import { SpeakingNusa } from "./speaking-nusa";
import { StoryBackdrop } from "./story/story-backdrop";

const text = UI_TEXT.practice.summary;
const savingText = UI_TEXT.tutor.summary;

type PracticeSummaryProps = {
  languageCode: LanguageCode;
  session: PracticeSession;
  // Kalimat penutup Nusa yang sedang dibacakan saat laporan tampil.
  closingLines: SpokenLine[];
  getVoiceLevel: () => number;
  /** Dipanggil sekali saat laporan tampil, untuk mulai membacakan salam penutup Nusa. */
  onResultShown: () => void;
  /** Cerita yang baru dimainkan; hasilnya tampil di tempat perpisahan cerita itu. */
  story: PracticeStory | null;
};

function SentenceList({
  heading,
  sentences,
  languageCode,
}: {
  heading: string;
  sentences: string[];
  languageCode: LanguageCode;
}) {
  if (sentences.length === 0) return null;
  return (
    <section className="card flex flex-col gap-2 p-4 text-left">
      <h2 className="text-lg">{heading}</h2>
      <ul className="flex flex-col gap-1.5">
        {sentences.map((sentence, index) => (
          <li key={index} lang={languageCode} className="font-semibold">
            {sentence}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Hasil sesi dan XP disimpan server saat Laporan Koreksi pertama kali tampil.
export function PracticeSummary({
  languageCode,
  session,
  closingLines,
  getVoiceLevel,
  onResultShown,
  story,
}: PracticeSummaryProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { method, topic, completedTasks, report } = session;
  const { state, retry } = useSubmitOnce(() =>
    finishPracticeSession({
      languageCode,
      method,
      topic: topic ?? "",
      completedTasks,
    }),
  );

  const savedResult =
    state.status === "done" && state.result.ok ? state.result : null;
  const isFailed = state.status !== "pending" && savedResult === null;
  const canShowResult = savedResult !== null;
  // Ref mencegah salam diputar dua kali saat React menjalankan efek dua kali di mode dev.
  const hasStartedClosingRef = useRef(false);
  const latestOnResultShown = useRef(onResultShown);
  useEffect(() => {
    latestOnResultShown.current = onResultShown;
  }, [onResultShown]);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul. Salam penutup Nusa baru diputar
  // setelah laporannya tampil.
  useEffect(() => {
    titleRef.current?.focus();
    if (!canShowResult || hasStartedClosingRef.current) return;
    hasStartedClosingRef.current = true;
    latestOnResultShown.current();
  }, [canShowResult]);

  if (isFailed) {
    return (
      <StatusMessage
        mood="think"
        title={savingText.saveFailedTitle}
        description={savingText.saveFailedBody}
      >
        <Button onClick={retry}>{savingText.retry}</Button>
      </StatusMessage>
    );
  }
  if (!savedResult) {
    return (
      <StatusMessage
        mood="think"
        title={savingText.saving}
        description={savingText.savingBody}
      />
    );
  }
  const { xp } = savedResult;
  const nusa = (
    <SpeakingNusa
      languageCode={languageCode}
      pose={getSummaryPose(completedTasks)}
      lines={closingLines}
      getVoiceLevel={getVoiceLevel}
      size={story ? "large" : "normal"}
    />
  );
  const details = (
    <>
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {text.title}
      </h1>
      <p className="text-muted">
        {text.body(completedTasks, TASKS_PER_SESSION)}
      </p>
      {xp > 0 ? (
        <p className="rounded-full bg-gold px-5 py-1.5 text-lg font-extrabold">
          {UI_TEXT.xpReward(xp)}
        </p>
      ) : (
        <p className="text-sm font-semibold text-muted">
          {text.noXp(MIN_AI_PRACTICE_TASKS)}
        </p>
      )}
      <div className="flex w-full flex-col gap-3">
        <SentenceList
          heading={text.correctHeading}
          sentences={report.correctSentences}
          languageCode={languageCode}
        />
        <SentenceList
          heading={text.missedHeading}
          sentences={report.missedImitations}
          languageCode={languageCode}
        />
        {report.corrections.length > 0 && (
          <section className="card flex flex-col gap-2 p-4 text-left">
            <h2 className="text-lg">{text.correctionsHeading}</h2>
            {report.corrections.map((correction, index) => (
              <CorrectionCard
                key={index}
                correction={correction}
                languageCode={languageCode}
              />
            ))}
          </section>
        )}
        {/* Tautan biasa agar halaman dimuat ulang dan sesi dimulai dari awal. */}
        <a
          href={`/latihan-ai?${LANGUAGE_PARAM}=${languageCode}`}
          className={buttonClassName()}
        >
          {text.again}
        </a>
        <Link href="/main" className={buttonClassName("secondary")}>
          {UI_TEXT.practice.back}
        </Link>
      </div>
    </>
  );

  // Mode Cerita: Nusa berpamitan di tempat perpisahan di ujung latar cerita yang dimainkan.
  if (story) {
    return (
      <main className="relative isolate flex min-h-dvh w-full flex-col">
        <div className="fixed inset-0 -z-10">
          <StoryBackdrop story={story} view={story.farewell} />
        </div>
        <p className="mx-auto mt-3 rounded-full border-2 border-border-deco bg-card/90 px-4 py-1 text-sm font-extrabold text-heading shadow-card backdrop-blur-sm">
          {UI_TEXT.practice.story.farewell(story.farewell.title)}
        </p>
        {/* Nusa besar di tengah tempat perpisahan sebagai pusat perhatian; panel hasil melayang di kanan atas. */}
        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center gap-4 px-4 py-4 lg:flex-row lg:items-stretch lg:gap-8">
          <div className="flex w-full flex-1 flex-col items-center justify-end lg:mb-4">
            {nusa}
          </div>
          <section className="flex w-full max-w-md shrink-0 flex-col items-center gap-4 rounded-3xl border-2 border-border-deco bg-page/95 p-5 text-center shadow-popup backdrop-blur-sm lg:mt-6 lg:max-h-[calc(100dvh-8rem)] lg:w-[26rem] lg:self-start lg:overflow-y-auto motion-safe:lg:animate-nusa-float">
            {details}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center gap-4 px-4 py-10 text-center">
      {nusa}
      {details}
    </main>
  );
}
