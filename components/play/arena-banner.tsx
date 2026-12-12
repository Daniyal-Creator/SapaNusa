import { Nusa } from "@/components/nusa/nusa";
import { HaloRays } from "@/components/ui/svg-motifs";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.play;

// Banner selalu menampilkan Nusa berbaju Jawa karena latarnya gapura candi bentar dan sawah Jawa.
const BANNER_OUTFIT = "jv";
const GAPURA_WIDTH = 220;
const GAPURA_HALF_PATH =
  "M0 200 V150 H6 V132 H12 V116 H18 V100 H24 V86 H30 V72 H38 V60 H46 V50 H54 V42 H62 V200 Z";
const GAPURA_TIER_LINES = [150, 132, 116, 100, 86, 72];
const PALM_FROND_PATHS = [
  "M0 0 C-10 -6 -22 -4 -30 6 C-20 0 -10 2 0 0 Z",
  "M0 0 C10 -6 22 -4 30 6 C20 0 10 2 0 0 Z",
  "M0 0 C-6 -12 -16 -18 -26 -16 C-14 -12 -6 -8 0 0 Z",
  "M0 0 C6 -12 16 -18 26 -16 C14 -12 6 -8 0 0 Z",
  "M0 0 C-2 -12 2 -22 8 -26 C4 -18 2 -10 0 0 Z",
];
const LEAF_PATH = "M0 0 C8 10 8 26 0 40 C-8 26 -8 10 0 0 Z";
const HANGING_LEAVES = [
  { x: 20, rotate: -20 },
  { x: 44, rotate: 10 },
  { x: 70, rotate: -8 },
  { x: 96, rotate: 22 },
  { x: 124, rotate: -14 },
  { x: 150, rotate: 6 },
];

export function ArenaBanner() {
  return (
    <section className="relative isolate h-44 overflow-hidden rounded-3xl border-[3px] border-heading bg-linear-to-b from-gold-light via-gold to-bronze sm:h-52 lg:h-[25vh] lg:min-h-52 lg:max-h-80">
      <SunGlow />
      <RidgeLayer />
      <PalmGroup />
      <PaddyFieldLayer />
      <HangingFoliage />
      <GapuraWithNusa />
      <div className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-heading via-heading/80 to-transparent sm:w-[55%]" />
      <div className="relative flex h-full max-w-[65%] flex-col justify-center gap-1 px-5 sm:px-8 lg:px-12">
        <h1 className="text-3xl leading-none text-page drop-shadow-[0_3px_0_var(--color-heading)] sm:text-5xl lg:text-6xl">
          {text.bannerTitle}
        </h1>
        <p className="font-heading text-base font-bold text-gold-light sm:text-xl">
          {text.bannerSubtitle}
        </p>
      </div>
    </section>
  );
}

// Matahari sore diletakkan di antara judul dan gapura agar cahayanya menerangi pemandangan.
function SunGlow() {
  return (
    <svg
      viewBox="0 0 140 140"
      aria-hidden="true"
      className="absolute top-[4%] right-[30%] hidden h-[80%] sm:block"
    >
      <HaloRays
        centerX={70}
        centerY={70}
        innerRadius={34}
        outerRadius={66}
        count={16}
        strokeWidth={3}
        className="stroke-page/40"
      />
      <circle cx="70" cy="70" r="30" className="fill-page/35" />
      <circle cx="70" cy="70" r="22" className="fill-page" />
    </svg>
  );
}

function RidgeLayer() {
  return (
    <svg
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-[24%] h-[34%] w-full"
    >
      <path
        d="M0 46 Q50 18 110 38 Q170 4 240 34 Q300 10 400 30 V60 H0 Z"
        className="fill-bronze-light/70"
      />
      <path
        d="M0 54 Q80 34 150 48 Q230 28 300 46 Q350 36 400 44 V60 H0 Z"
        className="fill-bronze/60"
      />
    </svg>
  );
}

function PalmGroup() {
  return (
    <svg
      viewBox="0 0 120 80"
      aria-hidden="true"
      className="absolute right-[34%] bottom-[18%] hidden h-[42%] fill-success sm:block"
    >
      <Palm x={30} height={60} />
      <Palm x={78} height={46} />
    </svg>
  );
}

type PalmProps = {
  x: number;
  height: number;
};

function Palm({ x, height }: PalmProps) {
  const crownY = 80 - height;

  return (
    <g>
      <path
        d={`M${x - 1.5} 80 Q${x - 4} ${crownY + height / 2} ${x} ${crownY} L${x + 2} ${crownY} Q${x - 1} ${crownY + height / 2} ${x + 1.5} 80 Z`}
      />
      <g transform={`translate(${x + 1} ${crownY})`}>
        {PALM_FROND_PATHS.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </g>
  );
}

function PaddyFieldLayer() {
  return (
    <svg
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-[30%] w-full"
    >
      <path
        d="M0 14 Q100 2 200 12 T400 8 V60 H0 Z"
        className="fill-paddy-light"
      />
      <path d="M0 28 Q120 16 230 28 T400 24 V60 H0 Z" className="fill-paddy" />
      <path
        d="M0 44 Q140 34 260 46 T400 42 V60 H0 Z"
        className="fill-success"
      />
      <path
        d="M0 22 Q110 12 210 22 T400 18 M0 38 Q130 28 245 40 T400 34 M0 52 Q150 44 270 54 T400 50"
        fill="none"
        strokeWidth="0.8"
        className="stroke-page/50"
      />
    </svg>
  );
}

function HangingFoliage() {
  return (
    <svg
      viewBox="0 0 170 50"
      aria-hidden="true"
      className="absolute top-0 right-0 h-[26%] fill-success"
    >
      {HANGING_LEAVES.map(({ x, rotate }) => (
        <path
          key={x}
          d={LEAF_PATH}
          transform={`translate(${x} -6) rotate(${rotate})`}
        />
      ))}
    </svg>
  );
}

// Dua belahan candi bentar; Nusa berdiri tepat di celahnya.
function GapuraWithNusa() {
  return (
    <div className="absolute right-0 bottom-0 aspect-[220/200] h-full">
      <Gapura />
      {/* Nusa adalah tombol interaktif, jadi posisinya diatur lewat pembungkus agar gaya modulnya tidak bentrok. */}
      <div className="absolute bottom-0 left-1/2 w-[54%] -translate-x-1/2">
        <Nusa outfit={BANNER_OUTFIT} mood="wave" className="w-full" />
      </div>
    </div>
  );
}

function Gapura() {
  return (
    <svg
      viewBox={`0 0 ${GAPURA_WIDTH} 200`}
      aria-hidden="true"
      className="absolute inset-x-0 bottom-[8%] h-[88%] w-full"
    >
      <GapuraHalf />
      <g transform={`translate(${GAPURA_WIDTH} 0) scale(-1 1)`}>
        <GapuraHalf />
      </g>
    </svg>
  );
}

function GapuraHalf() {
  return (
    <g>
      <path d={GAPURA_HALF_PATH} className="fill-bronze-dark" />
      <g strokeWidth="2" className="stroke-heading/50">
        {GAPURA_TIER_LINES.map((y) => (
          <line key={y} x1="0" y1={y} x2="62" y2={y} />
        ))}
      </g>
      <rect
        x="20"
        y="160"
        width="26"
        height="26"
        rx="2"
        className="fill-bronze"
      />
      <path d="M33 164 L42 173 L33 182 L24 173 Z" className="fill-gold-light" />
    </g>
  );
}
