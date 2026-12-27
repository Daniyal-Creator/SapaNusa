"use client";

import { useRef, useState } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { useKeepStartInView } from "@/hooks/use-keep-start-in-view";
import { usePrivacyNarration } from "@/hooks/use-privacy-narration";
import type { NusaPose } from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import { NarrationControls } from "./narration-controls";
import { NarrationProgress } from "./narration-progress";
import { PrivacySection } from "./privacy-section";

const text = UI_TEXT.privacy;
const SECTION_COUNT = text.sections.length;
// Pose bergantian supaya gerak Nusa berganti di setiap bagian.
const SECTION_POSES: readonly NusaPose[] = ["greeting", "asking", "happy"];
const FINISHED_POSE: NusaPose = "thumbs-up";
// Mulut Nusa terus bergerak selama bagiannya berjalan, lalu berhenti saat dijeda atau selesai.
const TALK_UNTIL_STOPPED_MS = Number.POSITIVE_INFINITY;

// Nusa berdiri di samping balon besar berisi kebijakan. Di HP Nusa pindah ke atas balon.
export function PrivacyNarrator() {
  const { dispatch, ...narration } = usePrivacyNarration(SECTION_COUNT);
  const [isShowingAll, setIsShowingAll] = useState(false);
  const { sectionIndex, isFinished } = narration;
  const narratorRef = useRef<HTMLDivElement>(null);
  useKeepStartInView(narratorRef, sectionIndex);
  const pose = isFinished
    ? FINISHED_POSE
    : SECTION_POSES[sectionIndex % SECTION_POSES.length];

  function toggleShowingAll() {
    // Selama semua bagian terbuka Nusa diam, dan lanjut lagi dari bagian yang sama setelah ditutup.
    dispatch({ kind: isShowingAll ? "pause-toggled" : "paused" });
    setIsShowingAll(!isShowingAll);
  }

  return (
    <div
      ref={narratorRef}
      className="flex flex-col items-center md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:items-start md:gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]"
    >
      <div className="md:sticky md:top-(--sticky-header-offset)">
        <ExpressiveNusa
          outfit="jawa"
          pose={pose}
          reactionKey={String(sectionIndex)}
          talkDurationMs={narration.isPlaying ? TALK_UNTIL_STOPPED_MS : 0}
          className="w-36 md:w-60 lg:w-80"
        />
      </div>
      <div className="relative flex w-full flex-col gap-5 card px-4 py-5 md:px-7 md:py-6">
        <BubbleTail />
        {!isShowingAll && (
          <NarrationProgress
            sectionIndex={sectionIndex}
            sectionCount={SECTION_COUNT}
            elapsedMs={narration.elapsedMs}
          />
        )}
        {/* Semua bagian menempati sel yang sama, jadi tinggi balon dan letak tombol tidak melompat saat berganti. */}
        <div
          aria-live="polite"
          className={isShowingAll ? "flex flex-col gap-7" : "grid"}
        >
          {text.sections.map((section, index) => (
            <PrivacySection
              key={section.heading}
              section={section}
              display={
                isShowingAll
                  ? "listed"
                  : index === sectionIndex
                    ? "narrated"
                    : "hidden"
              }
            />
          ))}
        </div>
        {!isShowingAll && (
          <NarrationControls narration={narration} dispatch={dispatch} />
        )}
        <button
          type="button"
          onClick={toggleShowingAll}
          className="min-h-11 cursor-pointer self-center px-3 text-sm font-bold text-muted underline transition-colors hover:text-heading"
        >
          {isShowingAll ? text.narrator.backToNusa : text.narrator.readAll}
        </button>
      </div>
    </div>
  );
}

// Ekor balon menunjuk ke Nusa: ke atas di HP, ke kiri mulai layar sedang.
function BubbleTail() {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-t-[1.5px] border-l-[1.5px] border-border-deco bg-card md:top-28 md:-left-[9px] md:translate-x-0 md:border-t-0 md:border-b-[1.5px]"
    />
  );
}
