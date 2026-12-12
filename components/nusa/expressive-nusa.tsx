"use client";

import { useRef } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useFocusGaze } from "@/hooks/use-focus-gaze";
import { useNusaPuppet } from "@/hooks/use-nusa-puppet";
import { RIG_STAGE, RIG_STILL_SRC } from "@/lib/nusa-rig";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";
import styles from "./expressive-nusa.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type ExpressiveNusaProps = {
  pose: NusaPose;
  /** Gerak kepala yang menyertai reaksi: mengangguk, menggeleng, atau menimbang. */
  cue?: NusaCue;
  /** Berganti tiap reaksi baru supaya gerakan pose diputar lagi walau posenya sama. */
  reactionKey?: string;
  /** Lama mulut Nusa bergerak seperti berbicara sejak reaksi dimulai. */
  talkDurationMs?: number;
  /** Nusa melirik ke field yang sedang aktif di halaman. */
  followsFocus?: boolean;
  /** Atur lebar lewat sini; tinggi mengikuti rasio panggung. */
  className?: string;
};

// Nusa berbaju pangsi Sunda yang dirakit dari potongan badan: tiap reaksi baru ia bergerak sekali
// lalu diam, sambil sesekali berkedip, menggerakkan mulut saat berbicara, dan melirik.
// Gambar diam tampil selama potongannya dimuat. Hiasan saja (aria-hidden): pesan Nusa
// disampaikan lewat teks di sebelahnya.
export function ExpressiveNusa({
  pose,
  cue,
  reactionKey,
  talkDurationMs = 0,
  followsFocus = false,
  className = "",
}: ExpressiveNusaProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const look = useFocusGaze(stageRef, followsFocus);
  const isPuppetReady = useNusaPuppet(
    canvasRef,
    { pose, cue, reactionKey, talkDurationMs, look },
    isMotionReduced,
  );

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className={`${styles.stage} ${className}`}
      style={{ aspectRatio: `${RIG_STAGE.width} / ${RIG_STAGE.height}` }}
    >
      {!isPuppetReady && (
        <span
          className={styles.still}
          style={{ backgroundImage: `url(${RIG_STILL_SRC})` }}
        />
      )}
      <canvas
        ref={canvasRef}
        data-ready={isPuppetReady}
        className={styles.canvas}
      />
    </div>
  );
}
