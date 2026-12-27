"use client";

import { useEffect, useRef } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useFocusGaze } from "@/hooks/use-focus-gaze";
import { useNusaPuppet, type KerisState } from "@/hooks/use-nusa-puppet";
import {
  DEFAULT_OUTFIT,
  getOutfitStillSrc,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import { SUNDA_RIG } from "@/lib/nusa-rig";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";
import styles from "./expressive-nusa.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Semua rig memakai rasio panggung yang sama, jadi ukuran Nusa tidak melompat saat ganti busana.
const STAGE_ASPECT_RATIO = `${SUNDA_RIG.stage.width} / ${SUNDA_RIG.stage.height}`;
// Nusa mengempis lalu memantul saat busananya berganti, bersamaan dengan kepulan asap.
const OUTFIT_POP_KEYFRAMES: Keyframe[] = [
  { transform: "scale(0.82)" },
  { transform: "scale(1.06)", offset: 0.6 },
  { transform: "scale(1)" },
];
const OUTFIT_POP_OPTIONS: KeyframeAnimationOptions = {
  duration: 420,
  easing: "ease-out",
};

type ExpressiveNusaProps = {
  /** Busana daerah yang dipakai; berganti dengan efek asap kecil. */
  outfit?: NusaOutfit;
  pose: NusaPose;
  /** Gerak kepala yang menyertai reaksi: mengangguk, menggeleng, atau menimbang. */
  cue?: NusaCue;
  /** Berganti tiap reaksi baru supaya gerakan pose diputar lagi walau posenya sama. */
  reactionKey?: string;
  /** Lama mulut Nusa bergerak seperti berbicara sejak reaksi dimulai. */
  talkDurationMs?: number;
  /** Nusa melirik ke field yang sedang aktif di halaman. */
  followsFocus?: boolean;
  /** Volume suara Nusa yang sedang diputar (0..1); bila ada, mulut mengikuti suara itu. */
  getVoiceLevel?: () => number;
  /**
   * Keris di tangan Nusa (busana bersendi saja): "sheathed" menyiapkan ruang gambar untuk ayunannya,
   * "swinging" memutar satu tebasan. Tanpa nilai, gambarnya sebatas panggung Nusa.
   */
  keris?: KerisState;
  /** Atur lebar lewat sini; tinggi mengikuti rasio panggung. */
  className?: string;
};

// Nusa berbusana daerah yang dirakit dari potongan badan: tiap reaksi baru ia bergerak sekali
// lalu diam, sambil sesekali berkedip, menggerakkan mulut saat berbicara, dan melirik.
// Gambar diam tampil selama potongannya dimuat. Hiasan saja (aria-hidden): pesan Nusa
// disampaikan lewat teks di sebelahnya.
export function ExpressiveNusa({
  outfit = DEFAULT_OUTFIT,
  pose,
  cue,
  reactionKey,
  talkDurationMs = 0,
  followsFocus = false,
  getVoiceLevel,
  keris,
  className = "",
}: ExpressiveNusaProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const look = useFocusGaze(stageRef, followsFocus);
  const { shownOutfit, outfitChangeCount } = useNusaPuppet(
    canvasRef,
    {
      outfit,
      pose,
      cue,
      reactionKey,
      talkDurationMs,
      look,
      getVoiceLevel,
      keris,
    },
    isMotionReduced,
  );
  const isPuppetReady = shownOutfit !== null;

  useEffect(() => {
    if (outfitChangeCount === 0 || isMotionReduced) return;
    canvasRef.current?.animate(OUTFIT_POP_KEYFRAMES, OUTFIT_POP_OPTIONS);
  }, [outfitChangeCount, isMotionReduced]);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className={`${styles.stage} ${className}`}
      data-outfit={shownOutfit ?? undefined}
      style={{ aspectRatio: STAGE_ASPECT_RATIO }}
    >
      {!isPuppetReady && (
        <span
          className={styles.still}
          style={{ backgroundImage: `url(${getOutfitStillSrc(outfit)})` }}
        />
      )}
      <canvas
        ref={canvasRef}
        data-ready={isPuppetReady}
        data-roomy={keris !== undefined}
        className={styles.canvas}
      />
      {outfitChangeCount > 0 && (
        <span key={outfitChangeCount} className={styles.poof} />
      )}
    </div>
  );
}
