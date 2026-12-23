"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { GATE_JUMP_FRAME_MS, GATE_TIMING } from "@/lib/game/gate-transition";
import {
  fitFrameOnStage,
  placeAtGateGap,
  type Box,
} from "@/lib/game/gate-jump";
import { pickJumpSheet } from "@/lib/gate-assets";
import type { LanguageCode } from "@/lib/languages";
import { NUSA_OUTFIT_NAMES } from "@/lib/nusa-outfit";
import styles from "./gate-transition.module.css";

/** Penanda panggung maskot pemain di Ruang Tunggu; nilainya busana maskot itu. */
export const GATE_LANDING_ATTRIBUTE = "data-gate-landing";

const landingOutfitSchema = z.enum(NUSA_OUTFIT_NAMES);

/** Frame ke-3 (indeks 2) Nusa lepas dari tanah, frame ke-5 (indeks 4) mendarat. */
const TAKEOFF_FRAME_INDEX = 2;
const LANDING_FRAME_INDEX = 4;
// Tinggi lengkung lompatan, sebanding dengan tinggi frame, di atas titik tertinggi antara awal dan akhir.
const JUMP_ARC_RATIO = 0.3;
// Kaki Nusa saat mulai melompat sedikit di atas tepi bawah layar.
const START_BOTTOM_GAP_RATIO = 0.04;
// Tanpa maskot untuk dituju, tinggi frame mengikuti layar.
const FALLBACK_HEIGHT_RATIO = 0.32;
// Bila tidak mendarat di maskot, Nusa memudar selama frame berbalik.
const FADE_FROM_FRAME_INDEX = 5;

type JumpPlan = {
  src: string;
  start: Box;
  end: Box;
  /** Mendarat tepat di maskot pemain, jadi tetap terlihat sampai maskot menggantikannya. */
  landsOnMascot: boolean;
};

function frameStartOffset(frameIndex: number): number {
  const elapsed = GATE_JUMP_FRAME_MS.slice(0, frameIndex).reduce(
    (sum, ms) => sum + ms,
    0,
  );
  return elapsed / GATE_TIMING.jumpMs;
}

// Dibaca sekali saat gerbang mulai terbuka: Ruang Tunggu sudah tergambar (masih transparan) di balik gerbang.
function planJump(languageCode: LanguageCode): JumpPlan {
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  const bottomGap = viewport.height * START_BOTTOM_GAP_RATIO;
  const stage = document.querySelector(`[${GATE_LANDING_ATTRIBUTE}]`);
  const parsedOutfit = landingOutfitSchema.safeParse(
    stage?.getAttribute(GATE_LANDING_ATTRIBUTE),
  );
  const landingOutfit = parsedOutfit.success ? parsedOutfit.data : null;
  const sheet = pickJumpSheet(landingOutfit, languageCode);
  const { landingFigure } = sheet;

  if (stage && landingOutfit) {
    const rect = stage.getBoundingClientRect();
    const end = fitFrameOnStage(rect, sheet.stageFigure, landingFigure);
    const start = placeAtGateGap(end, landingFigure, viewport, bottomGap);
    return { src: sheet.src, start, end, landsOnMascot: true };
  }

  const height = viewport.height * FALLBACK_HEIGHT_RATIO;
  const size = {
    width: (height * landingFigure.imageWidth) / landingFigure.imageHeight,
    height,
  };
  const start = placeAtGateGap(size, landingFigure, viewport, bottomGap);
  return { src: sheet.src, start, end: start, landsOnMascot: false };
}

function translate({ left, top }: Box, liftPx = 0): string {
  return `translate(${left}px, ${top - liftPx}px)`;
}

function buildMoveKeyframes({ start, end }: JumpPlan): Keyframe[] {
  const takeoff = frameStartOffset(TAKEOFF_FRAME_INDEX);
  const landing = frameStartOffset(LANDING_FRAME_INDEX);
  const apex: Box = {
    ...end,
    left: (start.left + end.left) / 2,
    top: Math.min(start.top, end.top),
  };
  return [
    { transform: translate(start), offset: 0 },
    { transform: translate(start), offset: takeoff, easing: "ease-out" },
    {
      transform: translate(apex, end.height * JUMP_ARC_RATIO),
      offset: (takeoff + landing) / 2,
      easing: "ease-in",
    },
    { transform: translate(end), offset: landing },
    { transform: translate(end), offset: 1 },
  ];
}

// Tiap frame ditahan sampai frame berikutnya (steps), jadi Nusa bergerak frame demi frame.
function buildFrameKeyframes(): Keyframe[] {
  const lastFrameIndex = GATE_JUMP_FRAME_MS.length - 1;
  const frames: Keyframe[] = GATE_JUMP_FRAME_MS.map((_, frameIndex) => ({
    backgroundPositionX: `${(frameIndex / lastFrameIndex) * 100}%`,
    offset: frameStartOffset(frameIndex),
    easing: "steps(1, end)",
  }));
  return [...frames, { backgroundPositionX: "100%", offset: 1 }];
}

// Nusa muncul sekilas memudar saat gerbang sudah cukup terbuka; tanpa maskot untuk dituju ia memudar lagi.
function buildOpacityKeyframes({ landsOnMascot }: JumpPlan): Keyframe[] {
  const fadeIn = frameStartOffset(1);
  if (landsOnMascot) {
    return [
      { opacity: 0, offset: 0 },
      { opacity: 1, offset: fadeIn },
      { opacity: 1, offset: 1 },
    ];
  }
  return [
    { opacity: 0, offset: 0 },
    { opacity: 1, offset: fadeIn },
    { opacity: 1, offset: frameStartOffset(FADE_FROM_FRAME_INDEX) },
    { opacity: 0, offset: 1 },
  ];
}

type GateJumperProps = {
  languageCode: LanguageCode;
  delayMs: number;
};

// Nusa melompat frame demi frame dari celah gerbang ke tempat maskot pemain di Ruang Tunggu,
// lalu berbalik menghadap pemain tepat di posisi idle maskot itu.
export function GateJumper({ languageCode, delayMs }: GateJumperProps) {
  const jumperRef = useRef<HTMLSpanElement>(null);
  const [plan] = useState(() => planJump(languageCode));

  useEffect(() => {
    const jumper = jumperRef.current;
    if (!jumper) return;
    // Sebelum mulai, Nusa tetap tersembunyi (opacity 0 di CSS) selama gerbang baru sedikit terbuka.
    const timing: KeyframeAnimationOptions = {
      duration: GATE_TIMING.jumpMs,
      delay: delayMs,
      fill: "forwards",
    };
    const animations = [
      jumper.animate(buildMoveKeyframes(plan), timing),
      jumper.animate(buildFrameKeyframes(), timing),
      jumper.animate(buildOpacityKeyframes(plan), timing),
    ];
    return () => animations.forEach((animation) => animation.cancel());
  }, [plan, delayMs]);

  return (
    <span
      ref={jumperRef}
      className={styles.jumper}
      style={{
        width: plan.start.width,
        height: plan.start.height,
        backgroundImage: `url(${plan.src})`,
      }}
    />
  );
}
