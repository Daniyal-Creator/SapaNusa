"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, Suspense, useRef } from "react";
import { useHideAfterDwell } from "@/hooks/use-hide-after-dwell";
import { usePageScrollable } from "@/hooks/use-page-scrollable";
import { useScrollPose } from "@/hooks/use-scroll-pose";
import { useScrollThumbDrag } from "@/hooks/use-scroll-thumb-drag";
import { SCROLL_POSES, type ScrollPose } from "@/lib/scroll-mascot";
import {
  getScrollNusaPlacement,
  SCROLL_NUSA_HIDE_ZONE_SELECTOR,
  type ScrollNusaPlacement,
} from "@/lib/scroll-nusa-placement";
import {
  getScrollNusaMiniSrc,
  getScrollNusaPartSrc,
  SCROLL_NUSA_PARTS,
  SCROLL_NUSA_RIGS,
} from "./scroll-nusa-rig";
import styles from "./scroll-nusa.module.css";

const HIDE_AFTER_DWELL_MS = 3000;

// Dipasang sekali di root layout supaya Nusa menemani semua halaman yang bisa di-scroll.
// Dibungkus Suspense karena usePathname() bersifat dinamis pada mode Cache Components Next.js 16.
export function ScrollNusa() {
  return (
    <Suspense fallback={null}>
      <ScrollNusaContent />
    </Suspense>
  );
}

// Komponen dipasang ulang tiap pindah halaman agar area sembunyi dan tinggi halaman dibaca ulang.
function ScrollNusaContent() {
  const pathname = usePathname();
  const placement = getScrollNusaPlacement(pathname);
  if (placement === "hidden") return null;
  return <ScrollNusaBar key={pathname} placement={placement} />;
}

type ScrollNusaBarProps = {
  placement: Exclude<ScrollNusaPlacement, "hidden">;
};

// Di layar lebar Nusa menjadi scrollbar halaman: jatuh saat turun, memanjat saat naik, dan bisa diseret.
// Di HP hanya Nusa mini yang muncul sebentar saat scroll; scrollbar bawaan disembunyikan dan scroll jari tetap biasa.
// Seluruhnya aria-hidden karena hanya cara tambahan untuk scroll; keyboard dan pembaca layar tetap memakai scroll biasa.
function ScrollNusaBar({ placement }: ScrollNusaBarProps) {
  const thumbRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const { pose, isScrolling } = useScrollPose(thumbRef);
  const { thumbHandlers, railHandlers } = useScrollThumbDrag(thumbRef, railRef);
  const isScrollable = usePageScrollable();
  const isHidden = useHideAfterDwell(
    SCROLL_NUSA_HIDE_ZONE_SELECTOR,
    HIDE_AFTER_DWELL_MS,
  );

  return (
    <div
      aria-hidden="true"
      data-placement={placement}
      data-scrollable={isScrollable}
      data-hidden={isHidden}
      data-scrolling={isScrolling}
      className={styles.scrollbar}
    >
      <div ref={railRef} className={styles.rail} {...railHandlers} />
      <div
        ref={thumbRef}
        data-pose={pose}
        className={styles.track}
        {...thumbHandlers}
      >
        {SCROLL_POSES.map((rigPose) => (
          <PoseFrame key={rigPose} pose={rigPose} isActive={rigPose === pose} />
        ))}
      </div>
    </div>
  );
}

type PoseFrameProps = { pose: ScrollPose; isActive: boolean };

// Semua pose dirender sekaligus (yang tidak aktif disembunyikan) supaya gambarnya sudah termuat saat pose berganti.
function PoseFrame({ pose, isActive }: PoseFrameProps) {
  const { aspectRatio, widthScale, parts } = SCROLL_NUSA_RIGS[pose];

  return (
    <div
      data-active={isActive}
      className={styles.frame}
      style={{ aspectRatio, "--width-scale": widthScale } as CSSProperties}
    >
      <span
        className={`${styles.layer} ${styles.mini}`}
        style={{ backgroundImage: `url(${getScrollNusaMiniSrc(pose)})` }}
      />
      <span className={styles.rig}>
        {SCROLL_NUSA_PARTS.map((part) => {
          const pivot = parts[part];
          if (!pivot) return null;
          return (
            <span
              key={part}
              data-part={part}
              className={styles.layer}
              style={{
                backgroundImage: `url(${getScrollNusaPartSrc(pose, part)})`,
                transformOrigin: pivot,
              }}
            />
          );
        })}
      </span>
    </div>
  );
}
