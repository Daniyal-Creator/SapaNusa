"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import type { NusaOutfit } from "@/lib/nusa-outfit";

const SPARK_PATH = "M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z";

// Busana yang sudah punya gambar jatuh per frame; busana lain terguling tanpa frame.
const FALL_FRAME_OUTFITS: Partial<Record<NusaOutfit, string>> = {
  jawa: "jawa",
  sunda: "sunda",
};

// Frame 1–5: terpental lalu jatuh terduduk (sekitar 0,8 detik). Frame 6–8: pusing, sedih, menunduk, diputar pelan.
const FRAME_DURATIONS_MS = [160, 160, 160, 160, 160, 650, 650, 700];
const FRAME_COUNT = FRAME_DURATIONS_MS.length;
/** Frame pertama yang menampilkan efek pusing (setelah maskot terduduk). */
const DIZZY_FROM_FRAME = 5;
// Lama adegan kalah sebelum layar hasil muncul: frame jatuh, lalu sedikit jeda di frame terakhir.
export const DEFEAT_SCENE_MS =
  FRAME_DURATIONS_MS.reduce((total, ms) => total + ms, 0) + 600;

// Frame disiapkan di kanvas 720×630: panggung Nusa (480×630) ada di tengahnya, sisanya ruang untuk badan yang
// terjatuh. Karena itu gambarnya 150% lebar panggung dan digeser 25% ke kiri.
const FRAME_WIDTH = 720;
const FRAME_HEIGHT = 630;
const STAGE_ASPECT_RATIO = "480 / 630";

function getFrameSrc(outfit: string, index: number): string {
  return `/nusa/fall/${outfit}-${String(index + 1).padStart(2, "0")}.webp`;
}

type FallingMascotProps = {
  outfit: NusaOutfit;
  /** Maskot lawan dicerminkan supaya tetap menghadap pemain. */
  isFacingLeft: boolean;
};

// Maskot yang kalah jatuh frame demi frame, lalu bintang berputar di atas kepalanya karena pusing.
export function FallingMascot({ outfit, isFacingLeft }: FallingMascotProps) {
  const frameOutfit = FALL_FRAME_OUTFITS[outfit];
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (frameIndex >= FRAME_COUNT - 1) return;
    const timer = window.setTimeout(
      () => setFrameIndex((index) => index + 1),
      FRAME_DURATIONS_MS[frameIndex],
    );
    return () => window.clearTimeout(timer);
  }, [frameIndex]);

  const isDizzy = frameIndex >= DIZZY_FROM_FRAME;

  return (
    <div
      aria-hidden="true"
      style={{ aspectRatio: STAGE_ASPECT_RATIO }}
      className={`relative w-full ${isFacingLeft ? "-scale-x-100" : ""}`}
    >
      {frameOutfit ? (
        <div
          className={`absolute inset-0 origin-bottom ${isDizzy ? "motion-safe:animate-dizzy-sway" : ""}`}
        >
          {FRAME_DURATIONS_MS.map((_, index) => (
            <Image
              key={index}
              src={getFrameSrc(frameOutfit, index)}
              alt=""
              width={FRAME_WIDTH}
              height={FRAME_HEIGHT}
              loading="eager"
              sizes="(min-width: 1280px) 384px, 336px"
              className={`absolute bottom-0 -left-1/4 h-auto w-[150%] max-w-none ${index === frameIndex ? "" : "invisible"}`}
            />
          ))}
        </div>
      ) : (
        <div className="absolute inset-0 origin-bottom-left motion-safe:animate-tumble">
          <ExpressiveNusa outfit={outfit} pose="surprised" className="w-full" />
        </div>
      )}
      {isDizzy && <DizzyStars hasFrames={frameOutfit !== undefined} />}
    </div>
  );
}

// Tiga bintang kecil yang berputar mengelilingi kepala dengan jeda berbeda.
function DizzyStars({ hasFrames }: { hasFrames: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute -translate-x-1/2 ${hasFrames ? "top-[12%] left-[41%]" : "top-[55%] left-[30%]"}`}
    >
      {[0, 1, 2].map((star) => (
        <svg
          key={star}
          viewBox="0 0 16 16"
          style={{ animationDelay: `${star * -0.4}s` }}
          className="absolute -top-2.5 -left-2.5 size-5 motion-safe:animate-dizzy-orbit"
        >
          <path
            d={SPARK_PATH}
            strokeWidth=".8"
            className="fill-gold stroke-primary-active"
          />
        </svg>
      ))}
    </span>
  );
}
