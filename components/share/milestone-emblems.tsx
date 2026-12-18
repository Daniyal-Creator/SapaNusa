import Image from "next/image";
import { TumpalRow } from "@/components/ui/svg-motifs";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

const VIEWBOX_SIZE = 200;
const CENTER = VIEWBOX_SIZE / 2;

const LEVEL_MEDAL_COUNT = 15;
const LEVEL_MEDAL_SIZE = 256;

type LevelEmblemProps = {
  level: number;
  className?: string;
};

/** Medali bernomor Level; Level di atas 15 memakai medali Level 15. */
export function LevelEmblem({ level, className }: LevelEmblemProps) {
  const medalNumber = Math.min(Math.max(level, 1), LEVEL_MEDAL_COUNT);

  return (
    <Image
      src={`/images/lencana/medali-level-${medalNumber}.webp`}
      alt=""
      aria-hidden="true"
      width={LEVEL_MEDAL_SIZE}
      height={LEVEL_MEDAL_SIZE}
      // Kartu bagikan dirender di luar layar, jadi gambar harus sudah termuat sebelum diekspor.
      loading="eager"
      className={`aspect-square h-auto object-contain ${className ?? ""}`}
    />
  );
}

type UnitTestEmblemProps = {
  unitOrder: number;
  className?: string;
};

/** Perisai bertepi tumpal dengan tanda centang, untuk Tes Unit yang lulus. */
export function UnitTestEmblem({ unitOrder, className }: UnitTestEmblemProps) {
  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      aria-hidden="true"
      className={className}
    >
      <path
        d="M100 12 L172 38 L168 112 C164 148 136 172 100 190 C64 172 36 148 32 112 L28 38 Z"
        strokeWidth="6"
        strokeLinejoin="round"
        className="fill-success stroke-gold"
      />
      <TumpalRow
        startX={44}
        endX={156}
        count={8}
        baseY={44}
        height={12}
        pointsDown
        className="fill-gold"
      />
      <path
        d="M66 96 L90 120 L136 72"
        fill="none"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-page"
      />
      <text
        x={CENTER}
        y="158"
        textAnchor="middle"
        className="fill-gold-light font-heading text-[22px] font-extrabold tracking-[0.15em]"
      >
        {text.unitEmblemLabel(unitOrder)}
      </text>
    </svg>
  );
}
