// Ilustrasi kartu mode di halaman Main; semuanya dekoratif sehingga disembunyikan dari pembaca layar.
import { Nusa } from "@/components/nusa/nusa";
import { HaloRays } from "@/components/ui/svg-motifs";
import type { NusaOutfit } from "@/components/nusa/rigs";

const SPEECH_DOT_OFFSETS = [-9, 0, 9];
// Lentera terbang (lampion kertas yang dilepas ke langit) tersebar di ketinggian berbeda supaya terasa sedang naik.
const SKY_LANTERNS = [
  { x: 30, y: 42, scale: 1.6, delay: "0s" },
  { x: 82, y: 22, scale: 1.1, delay: "-1.6s" },
  { x: 122, y: 12, scale: 0.7, delay: "-3.1s" },
  { x: 166, y: 24, scale: 1.15, delay: "-2.4s" },
  { x: 214, y: 38, scale: 1.5, delay: "-0.8s" },
];
const STAR_POSITIONS = [
  { x: 20, y: 70 },
  { x: 120, y: 18 },
  { x: 180, y: 76 },
  { x: 228, y: 62 },
  { x: 62, y: 96 },
];

export function DuelIllustration() {
  return (
    <div className="relative flex h-full items-end justify-center gap-1 bg-linear-to-b from-highlight to-gold pb-3">
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-[140%] -translate-x-1/2 -translate-y-1/2"
      >
        <HaloRays
          centerX={100}
          centerY={100}
          innerRadius={24}
          outerRadius={96}
          count={18}
          strokeWidth={5}
          className="stroke-page/40"
        />
      </svg>
      <Nusa outfit="jv" mood="wave" className="relative w-[30%] max-w-28" />
      <span className="relative mb-[12%] font-heading text-4xl font-extrabold text-primary drop-shadow-[0_3px_0_var(--color-page)]">
        VS
      </span>
      <Nusa
        outfit="su"
        mood="wave"
        className="relative w-[30%] max-w-28 -scale-x-100"
      />
    </div>
  );
}

export function MarketIllustration() {
  return (
    <div className="relative h-full bg-linear-to-b from-success-tint to-surface">
      <svg
        viewBox="0 0 240 140"
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <MarketStall x={18} awningClassName="fill-danger" />
        <MarketStall x={128} awningClassName="fill-teal" />
        <rect x="0" y="132" width="240" height="8" className="fill-bronze" />
        <SpeechBubble x={30} y={14} className="fill-card" />
        <SpeechBubble x={150} y={30} className="fill-gold-light" mirrored />
      </svg>
    </div>
  );
}

type MarketStallProps = {
  x: number;
  awningClassName: string;
};

function MarketStall({ x, awningClassName }: MarketStallProps) {
  return (
    <g transform={`translate(${x} 64)`}>
      <rect x="6" y="14" width="4" height="54" className="fill-bronze-dark" />
      <rect x="84" y="14" width="4" height="54" className="fill-bronze-dark" />
      <path d="M0 16 L8 0 H86 L94 16 Z" className={awningClassName} />
      <path
        d="M20 0 L16 16 H32 L36 0 Z M52 0 L48 16 H64 L68 0 Z"
        className="fill-page"
      />
      <rect
        x="2"
        y="44"
        width="90"
        height="24"
        rx="3"
        className="fill-bronze"
      />
      <circle cx="22" cy="42" r="7" className="fill-gold" />
      <circle cx="36" cy="42" r="7" className="fill-danger" />
      <circle cx="58" cy="42" r="7" className="fill-paddy" />
      <circle cx="72" cy="42" r="7" className="fill-gold" />
    </g>
  );
}

type SpeechBubbleProps = {
  x: number;
  y: number;
  className: string;
  mirrored?: boolean;
};

function SpeechBubble({
  x,
  y,
  className,
  mirrored = false,
}: SpeechBubbleProps) {
  const tailPath = mirrored
    ? "M44 30 L54 44 L36 30 Z"
    : "M16 30 L6 44 L24 30 Z";

  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`${className} stroke-heading`} strokeWidth="2">
        <rect x="0" y="0" width="60" height="32" rx="14" />
        <path d={tailPath} />
      </g>
      <g className="fill-heading">
        {SPEECH_DOT_OFFSETS.map((offset) => (
          <circle key={offset} cx={30 + offset} cy="16" r="3" />
        ))}
      </g>
    </g>
  );
}

type LanternNightIllustrationProps = {
  outfit: NusaOutfit;
};

export function LanternNightIllustration({
  outfit,
}: LanternNightIllustrationProps) {
  return (
    <div className="relative flex h-full items-end justify-center bg-linear-to-b from-plum-dark to-plum pb-2">
      <svg
        viewBox="0 0 240 140"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      >
        <g className="fill-gold-light">
          {STAR_POSITIONS.map(({ x, y }) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />
          ))}
        </g>
        {SKY_LANTERNS.map((lantern) => (
          <SkyLantern key={lantern.x} {...lantern} />
        ))}
        <SpeechBubble x={150} y={72} className="fill-card" mirrored />
      </svg>
      <Nusa outfit={outfit} mood="talk" className="relative w-[32%] max-w-28" />
    </div>
  );
}

type SkyLanternProps = {
  x: number;
  y: number;
  scale: number;
  delay: string;
};

function SkyLantern({ x, y, scale, delay }: SkyLanternProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g
        className="motion-safe:animate-lantern-drift [transform-box:fill-box] [transform-origin:center]"
        style={{ animationDelay: delay }}
      >
        <circle cx="0" cy="4" r="20" className="fill-gold/20" />
        <path
          d="M-11 -12 Q0 -18 11 -12 L8 13 Q0 15 -8 13 Z"
          className="fill-gold-light"
        />
        <path
          d="M-6 -11 Q0 -14 6 -11 L4 11 Q0 12 -4 11 Z"
          className="fill-page/70"
        />
        <path
          d="M-4 -14 L-3 13 M4 -14 L3 13"
          strokeWidth="0.8"
          className="stroke-gold/60"
        />
        <rect
          x="-8"
          y="12"
          width="16"
          height="2"
          rx="1"
          className="fill-bronze"
        />
        <path d="M0 21 Q-3 18 0 14 Q3 18 0 21 Z" className="fill-cta" />
        <circle cx="0" cy="18.5" r="1.2" className="fill-page" />
      </g>
    </g>
  );
}
