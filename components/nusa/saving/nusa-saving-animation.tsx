"use client";

import { useRef } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSavingPuppet } from "@/hooks/use-saving-puppet";
import type { LanguageCode } from "@/lib/languages";
import { REDUCED_MOTION_QUERY } from "@/lib/reduced-motion";
import { SAVING_STAGE } from "@/lib/saving-scene/mascot";
import type {
  SavingActivity,
  SavingClip,
  SavingStatus,
} from "@/lib/saving-scene/scene-script";
import styles from "./nusa-saving-animation.module.css";

const STAGE_ASPECT_RATIO = `${SAVING_STAGE.width} / ${SAVING_STAGE.height}`;

type NusaSavingAnimationProps = {
  activity: SavingActivity;
  status: SavingStatus;
  /** Menentukan busana Nusa dan aksara di lembarnya. */
  languageCode: LanguageCode;
  /** Atur lebar lewat sini; tinggi mengikuti rasio panggung. */
  className: string;
};

// Nusa menyimpan hasil belajar sesuai aktivitasnya. Hiasan saja (aria-hidden): keadaannya
// disampaikan lewat judul dan keterangan di bawahnya.
export function NusaSavingAnimation({
  activity,
  status,
  languageCode,
  className,
}: NusaSavingAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  // Setelah berhasil, siklus yang sedang berjalan dibiarkan selesai sampai halaman hasil menggantikannya.
  const clip: SavingClip = status === "error" ? "error" : "saving";
  const isReady = useSavingPuppet(canvasRef, {
    activity,
    clip,
    languageCode,
    isMotionReduced,
  });

  return (
    <div
      aria-hidden="true"
      data-activity={activity}
      data-status={status}
      className={`${styles.stage} ${className}`}
      style={{ aspectRatio: STAGE_ASPECT_RATIO }}
    >
      {!isReady && (
        // Tampil selama potongan animasi dimuat, dan seterusnya bila gagal dimuat.
        // eslint-disable-next-line @next/next/no-img-element -- sudah dikompresi dan harus tampil seketika
        <img
          src={getSavingStillSrc(languageCode, activity, clip)}
          alt=""
          className={styles.still}
        />
      )}
      <canvas ref={canvasRef} data-ready={isReady} className={styles.canvas} />
    </div>
  );
}

function getSavingStillSrc(
  languageCode: LanguageCode,
  activity: SavingActivity,
  clip: SavingClip,
) {
  return `/animations/nusa/saving/${languageCode}/${activity}-${clip}.webp`;
}
