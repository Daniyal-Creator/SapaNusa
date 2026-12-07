"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getAiPracticeXp } from "@/lib/xp";

const text = UI_TEXT.tutor.summary;

type SessionSummaryProps = {
  languageCode: LanguageCode;
  learnerTurnCount: number;
  correctionCount: number;
};

// shortcut: XP hanya ditampilkan; simpan xp_events ai_practice lewat Server Action saat backend dipasang.
export function SessionSummary({
  languageCode,
  learnerTurnCount,
  correctionCount,
}: SessionSummaryProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const xp = getAiPracticeXp(learnerTurnCount);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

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
