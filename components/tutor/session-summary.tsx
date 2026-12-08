"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { finishTutorSession } from "@/app/latihan-ai/actions";
import { Nusa } from "@/components/nusa/nusa";
import { StatusMessage } from "@/components/shell/status-message";
import { Button, buttonClassName } from "@/components/ui/button";
import { useSubmitOnce } from "@/hooks/use-submit-once";
import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import type { TutorMode } from "@/lib/tutor/modes";
import { UI_TEXT } from "@/lib/ui-text";
import type { TutorTurn } from "@/lib/validators/tutor";

const text = UI_TEXT.tutor.summary;

type SessionSummaryProps = {
  languageCode: LanguageCode;
  mode: TutorMode;
  turns: TutorTurn[];
  correctionCount: number;
};

// Sesi dan XP disimpan server saat ringkasan pertama kali tampil.
export function SessionSummary({
  languageCode,
  mode,
  turns,
  correctionCount,
}: SessionSummaryProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { state, retry } = useSubmitOnce(() =>
    finishTutorSession({ languageCode, mode, turns }),
  );
  const learnerTurnCount = turns.filter(
    ({ role }) => role === "learner",
  ).length;

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul.
  useEffect(() => {
    titleRef.current?.focus();
  }, [state.status]);

  if (state.status === "pending") {
    return (
      <StatusMessage
        mood="think"
        title={text.saving}
        description={text.savingBody}
      />
    );
  }
  if (state.status === "failed" || !state.result.ok) {
    return (
      <StatusMessage
        mood="think"
        title={text.saveFailedTitle}
        description={text.saveFailedBody}
      >
        <Button onClick={retry}>{text.retry}</Button>
      </StatusMessage>
    );
  }
  const { xp } = state.result;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <Nusa outfit={languageCode} mood="happy" className="w-32" />
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {text.title}
      </h1>
      <p className="text-muted">
        {xp > 0 ? text.body(learnerTurnCount, correctionCount) : text.noTurns}
      </p>
      {xp > 0 && (
        <p className="rounded-full bg-gold px-5 py-1.5 text-lg font-extrabold">
          {UI_TEXT.xpReward(xp)}
        </p>
      )}
      <div className="flex w-full flex-col gap-3">
        {/* Tautan biasa agar halaman dimuat ulang dan sesi dimulai dari awal. */}
        <a
          href={`/latihan-ai?${LANGUAGE_PARAM}=${languageCode}`}
          className={buttonClassName()}
        >
          {text.again}
        </a>
        <Link href="/main" className={buttonClassName("secondary")}>
          {UI_TEXT.tutor.back}
        </Link>
      </div>
    </main>
  );
}
