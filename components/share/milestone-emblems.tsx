import { HaloRays, TumpalRow } from "@/components/ui/svg-motifs";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

const VIEWBOX_SIZE = 200;
const CENTER = VIEWBOX_SIZE / 2;

type LevelEmblemProps = {
  level: number;
  className?: string;
};

/** Medali bersinar berisi angka Level baru. */
export function LevelEmblem({ level, className }: LevelEmblemProps) {
  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      aria-hidden="true"
      className={className}
    >
      <HaloRays
        centerX={CENTER}
        centerY={CENTER}
        innerRadius={76}
        outerRadius={94}
        count={16}
        strokeWidth={6}
        className="stroke-gold"
      />
      <circle
        cx={CENTER}
        cy={CENTER}
        r="68"
        strokeWidth="6"
        className="fill-primary stroke-gold"
      />
      <circle
        cx={CENTER}
        cy={CENTER}
        r="56"
        fill="none"
        strokeWidth="2"
        strokeDasharray="2 6"
        strokeLinecap="round"
        className="stroke-gold-light"
      />
      <text
        x={CENTER}
        y="78"
        textAnchor="middle"
        className="fill-gold-light font-heading text-[18px] font-extrabold tracking-[0.2em]"
      >
        {text.levelEmblemLabel}
      </text>
      <text
        x={CENTER}
        y="138"
        textAnchor="middle"
        className="fill-page font-heading text-[64px] font-extrabold"
      >
        {level}
      </text>
    </svg>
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
