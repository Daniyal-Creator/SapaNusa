import { useId } from "react";
import type { HeroLanguageCode } from "@/lib/landing-greetings";
import styles from "./landing-motion.module.css";

/** Ukuran kanvas peta mini; letak pin di hero dihitung dari koordinat yang sama. */
export const MINI_MAP_VIEWBOX = { width: 760, height: 480 } as const;

/** Ujung jalur terakota, tempat pin tiap bahasa berdiri (koordinat MINI_MAP_VIEWBOX). */
export const MINI_MAP_PIN_POINTS: Record<
  HeroLanguageCode,
  { x: number; y: number }
> = {
  su: { x: 196, y: 262 },
  jv: { x: 604, y: 316 },
};

const ISLAND_PATH =
  "M50 330C20 270 70 200 160 190C200 140 300 118 380 134C470 108 590 120 650 172C720 190 752 268 722 326C746 382 690 444 590 440C510 468 400 474 310 458C210 470 100 448 70 404C34 384 36 352 50 330Z";

// Jalur dari pin Sunda, lewat gundukan Nusa, sampai pin Jawa.
const TRAIL_PATH = "M196 262C200 340 270 396 340 410C420 424 520 404 604 316";

const BUSHES = [
  { cx: 62, cy: 344, r: 15 },
  { cx: 84, cy: 360, r: 11 },
  { cx: 700, cy: 360, r: 16 },
  { cx: 680, cy: 384, r: 11 },
  { cx: 506, cy: 446, r: 13 },
  { cx: 262, cy: 452, r: 11 },
  { cx: 470, cy: 226, r: 10 },
] as const;

const FLOWERS = [
  { x: 296, y: 430 },
  { x: 476, y: 432 },
  { x: 548, y: 404 },
  { x: 120, y: 408 },
  { x: 660, y: 410 },
  { x: 312, y: 212 },
] as const;

const ROCKS = [
  { cx: 452, cy: 458, rx: 9, ry: 5 },
  { cx: 104, cy: 318, rx: 7, ry: 4 },
  { cx: 690, cy: 300, rx: 8, ry: 4 },
] as const;

const SHADOW_CLASS = "fill-success/25";

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M4 30a16 16 0 0 1 30-8 20 20 0 0 1 38 6 13 13 0 0 1 6 24H6a11 11 0 0 1-2-22Z"
        strokeWidth="2"
        className="fill-card stroke-surface-strong"
      />
    </g>
  );
}

function Mountains() {
  return (
    <g>
      <path
        d="M120 220C190 160 240 86 292 80C344 86 396 150 470 206Z"
        className="fill-paddy/35"
      />
      <path
        d="M292 80C276 120 280 150 300 180"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-card/40"
      />
      <path
        d="M400 214C470 140 520 64 566 60C616 68 664 150 720 222Z"
        className="fill-success/30"
      />
      <path
        d="M566 60C552 98 560 130 582 160"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-card/40"
      />
      <path
        d="M30 260C80 220 120 180 150 178C188 182 222 222 268 252Z"
        className="fill-paddy/30"
      />
    </g>
  );
}

function River() {
  return (
    <g fill="none" strokeLinecap="round">
      <path
        d="M560 150C540 190 590 214 560 244C526 278 452 262 430 300C412 330 452 352 430 384"
        strokeWidth="16"
        className="stroke-teal/25"
      />
      <path
        d="M560 150C540 190 590 214 560 244C526 278 452 262 430 300C412 330 452 352 430 384"
        strokeWidth="3"
        strokeDasharray="10 14"
        className="stroke-card/70"
      />
    </g>
  );
}

function RiceTerraces() {
  const terraces = [
    "M70 330C120 318 200 316 262 326L270 346C206 338 130 340 76 352Z",
    "M76 352C130 340 206 338 270 346L280 370C212 362 136 364 82 378Z",
    "M82 378C136 364 212 362 280 370L290 396C220 388 146 390 90 406Z",
    "M90 406C146 390 220 388 290 396L298 420C230 414 158 416 100 432Z",
  ];
  return (
    <g strokeWidth="2" className="stroke-paddy/70">
      {terraces.map((d, index) => (
        <path
          key={d}
          d={d}
          className={
            index % 2 === 0 ? "fill-gold-light/75" : "fill-paddy-light"
          }
        />
      ))}
      <path
        d="M110 340v-6M140 338v-6M170 336v-6M200 336v-6M230 338v-6M120 366v-6M156 362v-6M192 360v-6M228 362v-6M130 392v-6M170 388v-6M210 388v-6M250 390v-6"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-success/50"
      />
    </g>
  );
}

function House({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="20" cy="26" rx="26" ry="5" className={SHADOW_CLASS} />
      <rect x="2" y="6" width="36" height="20" rx="2" className="fill-card" />
      <rect
        x="16"
        y="14"
        width="8"
        height="12"
        className="fill-accent-brown/70"
      />
      <path d="M-6 8h52l-10-18H4Z" className="fill-terracotta" />
    </g>
  );
}

function Joglo() {
  return (
    <g transform="translate(560 196)">
      <ellipse cx="50" cy="44" rx="68" ry="8" className={SHADOW_CLASS} />
      <rect
        x="4"
        y="32"
        width="92"
        height="11"
        rx="2"
        className="fill-bronze-dark/80"
      />
      {[12, 34, 58, 82].map((x) => (
        <rect
          key={x}
          x={x}
          y="8"
          width="6"
          height="25"
          className="fill-accent-brown"
        />
      ))}
      <path d="M-18 12h136l-24-20H6Z" className="fill-terracotta" />
      <path d="M16 -6h68l-17-26H33Z" className="fill-bronze-dark" />
      <path
        d="M30 -32h40"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-bronze-dark"
      />
    </g>
  );
}

function Tree({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="58" rx="36" ry="6" className={SHADOW_CLASS} />
      <path
        d="M-5 58c2-18 2-34-2-50h14c-4 16-4 32-2 50Z"
        className="fill-bronze-dark/80"
      />
      <circle cx="-18" cy="10" r="24" className="fill-success/70" />
      <circle cx="20" cy="6" r="26" className="fill-success/60" />
      <circle cx="0" cy="-12" r="26" className="fill-paddy" />
    </g>
  );
}

function Palm({
  x,
  y,
  flip = false,
}: {
  x: number;
  y: number;
  flip?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <ellipse cx="6" cy="0" rx="22" ry="4" className={SHADOW_CLASS} />
      <path
        d="M0 0C4-26 2-52 12-76"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        className="stroke-bronze-dark/80"
      />
      <g className="fill-success/75">
        <path d="M12-76c-14-8-30-6-40 6 14-4 26-2 40-6Z" />
        <path d="M12-76c12-12 30-12 40-2-14-2-26 0-40 2Z" />
        <path d="M12-76c-6-14-2-28 10-34-4 12-6 22-10 34Z" />
        <path d="M12-76c-16 2-26 14-26 28 8-12 16-20 26-28Z" />
        <path d="M12-76c16 0 28 12 30 26-10-12-18-20-30-26Z" />
      </g>
      <circle cx="12" cy="-72" r="4" className="fill-bronze" />
    </g>
  );
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx="0"
          cy="-4"
          r="3"
          transform={`rotate(${angle})`}
          className="fill-card"
        />
      ))}
      <circle r="2.2" className="fill-gold" />
    </g>
  );
}

function GrassMound() {
  return (
    <g>
      <ellipse cx="380" cy="452" rx="118" ry="24" className="fill-success/30" />
      <ellipse cx="380" cy="444" rx="110" ry="22" className="fill-paddy" />
      <ellipse
        cx="380"
        cy="438"
        rx="100"
        ry="15"
        className="fill-paddy-light"
      />
      <path
        d="M288 440l-4-13 8 10 3-14 5 16M462 442l3-13 2 11 6-12-2 15"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-success/70"
      />
    </g>
  );
}

type HeroMiniMapProps = {
  /** Pin yang sedang aktif; titik-titik jalur bergerak menuju pin ini. */
  selectedCode: HeroLanguageCode;
  className?: string;
};

// Peta mini bergaya papan game 2D di sisi kanan hero: pulau organik bertepi tanah tebal, gunung,
// bukit berlapis, sungai, sawah bertingkat, joglo, rumah, pohon kelapa, dan jalur terakota.
// Warnanya matte dan bayangannya tipis, senada dengan aset Nusa. Awan dan jalur bergerak pelan
// hanya bila pengguna tidak meminta gerak dikurangi. Hiasan saja (aria-hidden): pin bahasanya
// tombol terpisah di atas gambar ini.
export function HeroMiniMap({
  selectedCode,
  className = "",
}: HeroMiniMapProps) {
  const clipId = useId();
  const { width, height } = MINI_MAP_VIEWBOX;
  const trailClass =
    selectedCode === "su" ? styles.trailTowardStart : styles.trailTowardEnd;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={ISLAND_PATH} />
        </clipPath>
      </defs>

      <g className={styles.cloudDrift}>
        <Cloud x={600} y={70} scale={1} />
        <Cloud x={150} y={110} scale={0.75} />
      </g>
      <Mountains />

      {/* Tepi papan: lapisan tanah lalu rumput, supaya pulaunya terlihat tebal seperti papan game. */}
      <path
        d={ISLAND_PATH}
        transform="translate(0 18)"
        className="fill-bronze-light/70"
      />
      <path d={ISLAND_PATH} transform="translate(0 8)" className="fill-paddy" />
      <path d={ISLAND_PATH} className="fill-paddy-pale" />

      <g clipPath={`url(#${clipId})`}>
        <path
          d="M0 236C120 180 230 188 300 226C400 172 520 166 760 222V480H0Z"
          className="fill-paddy/55"
        />
        <path
          d="M60 230C150 206 220 210 280 236M430 210C520 190 600 196 680 220"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          className="stroke-card/35"
        />
        <path
          d="M0 296C110 254 210 258 300 286C410 246 560 248 760 284V480H0Z"
          className="fill-paddy-light"
        />
        <River />
        <RiceTerraces />
        <path
          d="M0 430C150 398 270 408 380 432C500 400 630 404 760 424V480H0Z"
          className="fill-paddy/35"
        />
      </g>

      <path
        d={ISLAND_PATH}
        fill="none"
        strokeWidth="3"
        className="stroke-paddy/50"
      />

      <Tree x={86} y={206} />
      <House x={92} y={274} />
      <House x={52} y={300} />
      <Joglo />
      <Palm x={700} y={300} />
      <Palm x={668} y={318} flip />
      {BUSHES.map((bush) => (
        <circle
          key={`${bush.cx}-${bush.cy}`}
          {...bush}
          className="fill-success/45"
        />
      ))}
      {ROCKS.map((rock) => (
        <ellipse
          key={`${rock.cx}-${rock.cy}`}
          {...rock}
          className="fill-silver/70"
        />
      ))}
      {FLOWERS.map((flower) => (
        <Flower key={`${flower.x}-${flower.y}`} {...flower} />
      ))}

      <path
        d={TRAIL_PATH}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="12 14"
        className={`stroke-terracotta/80 ${trailClass}`}
      />
      <GrassMound />
    </svg>
  );
}
