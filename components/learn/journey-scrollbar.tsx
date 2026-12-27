"use client";

import { type ReactNode, type RefObject, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { NUSA_RIGS } from "@/components/nusa/rigs";
import { useJourneyRunner } from "@/hooks/use-journey-runner";
import { useScrollbarDrag } from "@/hooks/use-scrollbar-drag";
import type { CssVariables } from "@/lib/css-variables";
import {
  getRunFrameSrc,
  RUN_FRAME_ASPECT_RATIO,
  RUN_FRAME_COUNT,
} from "@/lib/journey-runner";
import type { LanguageCode } from "@/lib/languages";

const RUN_FRAME_INDEXES = Array.from(
  { length: RUN_FRAME_COUNT },
  (_, index) => index,
);

const FACING_CLASSES = {
  left: "-scale-x-100",
  right: "",
} as const;

type JourneyScrollbarProps = {
  scrollerRef: RefObject<HTMLElement | null>;
  outfit: LanguageCode;
  /** Titik unit di sepanjang rel, digambar di belakang Nusa. */
  milestones: ReactNode;
  className?: string;
};

/**
 * Pengganti scrollbar mendatar kanvas: Nusa berlari sepanjang jalan kecil mengikuti geseran.
 * Rel dan Nusa aria-hidden karena hanya cara tambahan; keyboard memakai titik unit atau tombol panah.
 */
export function JourneyScrollbar({
  scrollerRef,
  outfit,
  milestones,
  className = "",
}: JourneyScrollbarProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const runner = useJourneyRunner(scrollerRef);
  const dragHandlers = useScrollbarDrag({ scrollerRef, railRef, thumbRef });
  const thumbPosition: CssVariables = {
    left: "calc(var(--journey-progress, 0) * (100% - var(--milestone-width) - var(--runner-width)))",
  };

  return (
    <div
      className={`relative h-22 [--milestone-width:4rem] [--runner-width:5.5rem] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-2 h-2.5 rounded-full border border-border-deco/50 bg-surface-strong/70"
      >
        <div className="absolute inset-x-3 top-1/2 h-0 -translate-y-1/2 border-t-2 border-dashed border-border-deco/70" />
      </div>
      {/* Rel Nusa berhenti selebar satu monumen sebelum ujung, tempat titik unit terakhir berdiri. */}
      <div
        ref={railRef}
        aria-hidden="true"
        className="absolute inset-y-0 right-(--milestone-width) left-0 cursor-pointer touch-none select-none"
        {...dragHandlers}
      />
      {milestones}

      <div
        ref={thumbRef}
        aria-hidden="true"
        className="absolute bottom-3 flex h-20 w-(--runner-width) cursor-grab touch-none items-end justify-center select-none active:cursor-grabbing"
        style={thumbPosition}
        {...dragHandlers}
      >
        {runner.phase === "running" ? (
          <RunFrames
            outfit={outfit}
            activeIndex={runner.frameIndex}
            facingClass={FACING_CLASSES[runner.facing]}
          />
        ) : (
          <div
            className="relative h-full"
            style={{ aspectRatio: NUSA_RIGS[outfit].aspectRatio }}
          >
            {/* Sama seperti setelah pindah pijakan: diam dengan wajah tenang, lalu lompat kecil kegirangan. */}
            <Nusa
              key={runner.phase}
              outfit={outfit}
              mood={runner.phase === "resting" ? "idle" : "happy"}
              isInteractive={false}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

type RunFramesProps = {
  outfit: LanguageCode;
  activeIndex: number;
  facingClass: string;
};

// Semua gambar lari dirender bertumpuk supaya sudah termuat saat gantian tampil.
function RunFrames({ outfit, activeIndex, facingClass }: RunFramesProps) {
  return (
    <div
      className={`relative h-full ${facingClass}`}
      style={{ aspectRatio: RUN_FRAME_ASPECT_RATIO }}
    >
      {RUN_FRAME_INDEXES.map((frameIndex) => (
        <span
          key={frameIndex}
          className={`absolute inset-0 bg-contain bg-bottom bg-no-repeat ${frameIndex === activeIndex ? "opacity-100" : "opacity-0"}`}
          style={{
            backgroundImage: `url(${getRunFrameSrc(outfit, frameIndex)})`,
          }}
        />
      ))}
    </div>
  );
}
