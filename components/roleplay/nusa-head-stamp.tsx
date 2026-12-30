import type { CSSProperties } from "react";
import { getOutfitStillSrc, type NusaOutfit } from "@/lib/nusa-outfit";
import styles from "./nusa-head-stamp.module.css";

export type StampTone = "self" | "partner";

type NusaHeadStampProps = {
  outfit: NusaOutfit;
  tone: StampTone;
  /** Cap ditekan penuh saat pilihan dikunci; sebelum itu masih samar seperti baru ditempelkan. */
  isPressed: boolean;
};

// Kepala Nusa di gambar diam (480 x 630) kira-kira berada di kotak 350 px mulai (55, 15).
// Ukuran dan posisi latar dihitung dari kotak itu supaya hanya kepalanya yang tampil di dalam cap.
const HEAD_CROP_STYLE = {
  backgroundSize: "137% auto",
  backgroundPosition: "42% 5%",
} as const;

const TONE_CLASSES: Record<StampTone, string> = {
  self: "border-primary-active text-primary-active rotate-[-12deg]",
  partner: "border-teal text-teal rotate-[10deg]",
};

/** Cap bergambar kepala Nusa yang menandai kartu pilihan seorang pemain di layar sempit. */
export function NusaHeadStamp({ outfit, tone, isPressed }: NusaHeadStampProps) {
  const style: CSSProperties = {
    ...HEAD_CROP_STYLE,
    backgroundImage: `url(${getOutfitStillSrc(outfit)})`,
  };

  return (
    <span
      aria-hidden="true"
      className={`grid size-[4.5rem] place-items-center rounded-full border-[3px] bg-card/90 p-0.5 shadow-[0_3px_0_var(--color-heading)] transition-opacity ${TONE_CLASSES[tone]} ${isPressed ? styles.pressed : "opacity-80"} ${styles.stamp}`}
    >
      <span
        className={`block size-full rounded-full border-2 border-dashed border-current bg-no-repeat ${tone === "partner" ? "-scale-x-100" : ""}`}
        style={style}
      />
    </span>
  );
}
