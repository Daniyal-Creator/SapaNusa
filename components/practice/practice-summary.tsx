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
import type { SpokenLine } from "@/lib/tutor/tutor-turn";
import { UI_TEXT } from "@/lib/ui-text";
import { MIN_AI_PRACTICE_TASKS } from "@/lib/xp";
import { CorrectionCard } from "./correction-card";
import { SpeakingNusa } from "./speaking-nusa";

const text = UI_TEXT.practice.summary;
const savingText = UI_TEXT.tutor.summary;

type PracticeSummaryProps = {
  languageCode: LanguageCode;
  session: PracticeSession;
  // Kalimat penutup Nusa yang sedang dibacakan saat laporan tampil.
  closingLines: SpokenLine[];
  getVoiceLevel: () => number;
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

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul.
  useEffect(() => {
    titleRef.current?.focus();
  }, [state.status]);

  if (state.status === "pending") {
    return (
      <StatusMessage
        mood="think"
        title={savingText.saving}
        description={savingText.savingBody}
      />
    );
  }
  if (state.status === "failed" || !state.result.ok) {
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
  const { xp } = state.result;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center gap-4 px-4 py-10 text-center">
      <SpeakingNusa
        languageCode={languageCode}
        pose={getSummaryPose(completedTasks)}
        lines={closingLines}
        getVoiceLevel={getVoiceLevel}
      />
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
    </main>
  );
}
