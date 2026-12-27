"use client";

import Image from "next/image";
import { useId, type ReactNode } from "react";
import { useMedalOwnerLabel } from "@/hooks/use-medal-owner-label";

// Semua medali digambar di kanvas yang sama: lingkaran di atas, pita di bawahnya, dan ruang untuk nama peraih.
export const MEDAL_WIDTH = 640;
export const MEDAL_HEIGHT = 660;
const SMALL_MEDAL_SCALE = 0.4;

type MedalImageProps = {
  src: string;
  /** Nama peraih yang ditulis melengkung di kaki medali. */
  learnerName?: string;
  /** Medali resolusi penuh, untuk kartu bagikan yang diunduh sebagai gambar. */
  isLarge?: boolean;
  className?: string;
  /** Tulisan tambahan di atas medali, dalam koordinat kanvas medali. */
  children?: ReactNode;
};

/** Gambar medali bergaya natural, dengan tulisan di atasnya agar satu gambar cocok untuk siapa pun. */
export function MedalImage({
  src,
  learnerName,
  isLarge = false,
  className = "",
  children,
}: MedalImageProps) {
  const ownerArcId = useId();
  const ownerLabel = useMedalOwnerLabel(learnerName);
  const scale = isLarge ? 1 : SMALL_MEDAL_SCALE;
  const hasOverlay = Boolean(children) || ownerLabel !== null;

  return (
    <div aria-hidden="true" className={`relative ${className}`}>
      <Image
        src={src}
        alt=""
        width={MEDAL_WIDTH * scale}
        height={MEDAL_HEIGHT * scale}
        // Kartu bagikan dirender di luar layar, jadi gambar harus sudah termuat sebelum diekspor.
        loading="eager"
        className="size-full object-contain"
      />
      {hasOverlay && (
        <svg
          viewBox={`0 0 ${MEDAL_WIDTH} ${MEDAL_HEIGHT}`}
          className="absolute inset-0 size-full"
        >
          {children}
          {ownerLabel && (
            <>
              <path id={ownerArcId} d="M150 600Q320 650 490 600" fill="none" />
              <text className="fill-ribbon font-heading text-[27px] font-extrabold tracking-[0.1em]">
                <textPath
                  href={`#${ownerArcId}`}
                  startOffset="50%"
                  textAnchor="middle"
                >
                  {ownerLabel}
                </textPath>
              </text>
            </>
          )}
        </svg>
      )}
    </div>
  );
}
