import type { CSSProperties, ReactNode } from "react";
import { GROUND_Y, INK } from "./story-props";

// Benda bergerak yang menghidupkan panorama Mode Cerita. Semua gerak hanya berjalan bila pengguna
// tidak memilih kurangi gerak, dan porosnya dihitung dari kotak benda itu sendiri.

const OUTLINE = {
  stroke: INK,
  strokeWidth: 4,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

type MotionProps = {
  className: string;
  /** Poros gerak di dalam kotak benda, misalnya "50% 100%" untuk kaki pohon. */
  origin?: string;
  delay?: number;
  duration?: number;
  style?: CSSProperties;
  children: ReactNode;
};

export function Motion({
  className,
  origin = "50% 100%",
  delay = 0,
  duration,
  style,
  children,
}: MotionProps) {
  return (
    <g
      className={className}
      style={{
        transformBox: "fill-box",
        transformOrigin: origin,
        animationDelay: `${delay}s`,
        ...(duration ? { animationDuration: `${duration}s` } : {}),
        ...style,
      }}
    >
      {children}
    </g>
  );
}

/** Pohon, rumpun, dan bendera bergoyang pelan tertiup angin. */
export function Sway({
  delay = 0,
  duration,
  children,
}: {
  delay?: number;
  duration?: number;
  children: ReactNode;
}) {
  return (
    <Motion
      className="motion-safe:animate-story-sway"
      delay={delay}
      duration={duration}
    >
      {children}
    </Motion>
  );
}

export function Flutter({
  delay = 0,
  origin = "0% 50%",
  children,
}: {
  delay?: number;
  origin?: string;
  children: ReactNode;
}) {
  return (
    <Motion
      className="motion-safe:animate-story-flutter"
      origin={origin}
      delay={delay}
    >
      {children}
    </Motion>
  );
}

export function Steam({
  x,
  y,
  count = 3,
  color = "var(--color-card)",
}: {
  x: number;
  y: number;
  count?: number;
  color?: string;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Motion
          key={index}
          className="opacity-0 motion-safe:animate-story-steam"
          delay={index * 0.8}
        >
          <path
            d={`M${x + index * 18 - (count - 1) * 9} ${y} q-12 -16 0 -32 q12 -16 0 -32`}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </Motion>
      ))}
    </>
  );
}

export function Bird({
  y,
  delay = 0,
  duration,
  color = INK,
  s = 1,
}: {
  y: number;
  delay?: number;
  duration?: number;
  color?: string;
  s?: number;
}) {
  return (
    <Motion
      className="motion-safe:animate-story-fly"
      delay={delay}
      duration={duration}
      origin="50% 50%"
    >
      <g transform={`translate(0 ${y}) scale(${s})`}>
        <Motion
          className="motion-safe:animate-story-flap"
          origin="50% 100%"
          delay={delay / 7}
        >
          <path
            d="M-22 0 Q-11 -14 0 0 Q11 -14 22 0"
            fill="none"
            stroke={color}
            strokeWidth={5}
            strokeLinecap="round"
          />
        </Motion>
      </g>
    </Motion>
  );
}

export function Chicken({
  x,
  flip = false,
  color = "var(--color-card)",
  delay = 0,
}: {
  x: number;
  flip?: boolean;
  color?: string;
  delay?: number;
}) {
  return (
    <g
      transform={`translate(${x} ${GROUND_Y}) scale(${flip ? -0.62 : 0.62} 0.62)`}
    >
      <path d="M-6 0 V-14 M6 0 V-14" stroke={INK} strokeWidth={4} />
      <path
        d="M-30 -40 Q-34 -14 -6 -12 H14 Q30 -16 26 -36 Q12 -46 -6 -42 Q-22 -60 -30 -40 Z"
        fill={color}
        {...OUTLINE}
      />
      <path
        d="M-30 -40 Q-40 -58 -26 -62"
        fill="none"
        stroke="var(--color-terracotta)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <Motion
        className="motion-safe:animate-story-peck"
        origin="0% 100%"
        delay={delay}
      >
        <circle cx="30" cy="-46" r="12" fill={color} {...OUTLINE} />
        <path
          d="M40 -48 L52 -44 L40 -40 Z"
          fill="var(--color-gold)"
          {...OUTLINE}
          strokeWidth={2}
        />
        <path
          d="M26 -58 q4 -10 10 -2"
          fill="var(--color-cta)"
          {...OUTLINE}
          strokeWidth={2}
        />
        <circle cx="33" cy="-48" r="2.5" fill={INK} />
      </Motion>
    </g>
  );
}

export function Pinwheel({ x, h = 220 }: { x: number; h?: number }) {
  const top = GROUND_Y - h;
  const blades = [
    "var(--color-cta)",
    "var(--color-gold)",
    "var(--color-teal)",
    "var(--color-plum)",
  ];
  return (
    <g>
      <path d={`M${x} ${GROUND_Y} V${top}`} stroke={INK} strokeWidth={8} />
      <path
        d={`M${x} ${GROUND_Y} V${top}`}
        stroke="var(--color-paddy)"
        strokeWidth={4}
      />
      <Motion className="motion-safe:animate-story-spin" origin="50% 50%">
        {blades.map((color, index) => (
          <path
            key={color}
            transform={`rotate(${index * 90} ${x} ${top})`}
            d={`M${x} ${top} L${x} ${top - 46} Q${x + 30} ${top - 30} ${x} ${top} Z`}
            fill={color}
            {...OUTLINE}
            strokeWidth={3}
          />
        ))}
      </Motion>
      <circle
        cx={x}
        cy={top}
        r="6"
        fill="var(--color-gold)"
        {...OUTLINE}
        strokeWidth={3}
      />
    </g>
  );
}

const CLOTHES = [
  "var(--color-cta)",
  "var(--color-teal)",
  "var(--color-gold)",
  "var(--color-plum)",
  "var(--color-card)",
];

export function Clothesline({
  x1,
  x2,
  y,
}: {
  x1: number;
  x2: number;
  y: number;
}) {
  const count = Math.floor((x2 - x1) / 70);
  return (
    <g>
      <path
        d={`M${x1} ${GROUND_Y} V${y - 10} M${x2} ${GROUND_Y} V${y - 10}`}
        stroke={INK}
        strokeWidth={8}
      />
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 24} ${x2} ${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
      />
      {Array.from({ length: count }, (_, index) => {
        const cx = x1 + 40 + index * 70;
        return (
          <Flutter key={cx} delay={index * 0.3} origin="50% 0%">
            <path
              d={`M${cx - 22} ${y + 12} H${cx + 22} L${cx + 26} ${y + 58} Q${cx} ${y + 64} ${cx - 26} ${y + 58} Z`}
              fill={CLOTHES[index % CLOTHES.length]}
              {...OUTLINE}
              strokeWidth={3}
            />
          </Flutter>
        );
      })}
    </g>
  );
}

/** Orang kecil di kejauhan yang mondar-mandir agar suasana ramai. */
export function Walker({
  x,
  distance = 240,
  shirt,
  delay = 0,
  duration,
  hat = false,
  s = 0.9,
  y = GROUND_Y - 4,
  isStill = false,
}: {
  x: number;
  y?: number;
  /** Berdiri di tempat (misalnya memegang tali layangan), hanya badannya yang bergerak pelan. */
  isStill?: boolean;
  distance?: number;
  shirt: string;
  delay?: number;
  duration?: number;
  hat?: boolean;
  s?: number;
}) {
  return (
    <Motion
      className={isStill ? "" : "motion-safe:animate-story-walk"}
      delay={delay}
      duration={duration}
      style={{ ["--walk-distance" as string]: `${distance}px` }}
    >
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx="0" cy="2" rx="30" ry="6" fill={INK} opacity={0.16} />
        <Motion
          className="motion-safe:animate-story-bob"
          duration={isStill ? 2.4 : 0.6}
        >
          <path
            d="M-12 0 V-40 M12 0 V-40"
            stroke={INK}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <path
            d="M-22 -36 Q-24 -96 0 -98 Q24 -96 22 -36 Z"
            fill={shirt}
            {...OUTLINE}
          />
          <circle
            cx="0"
            cy="-116"
            r="20"
            fill="var(--color-bronze-light)"
            {...OUTLINE}
          />
          {hat ? (
            <path
              d="M-34 -122 L0 -150 L34 -122 Z"
              fill="var(--color-gold-light)"
              {...OUTLINE}
            />
          ) : (
            <path
              d="M-20 -118 Q-20 -138 0 -138 Q20 -138 20 -118 Q6 -128 -20 -118 Z"
              fill={INK}
            />
          )}
        </Motion>
      </g>
    </Motion>
  );
}

export function Fire({ x, y }: { x: number; y: number }) {
  return (
    <Motion className="motion-safe:animate-story-flicker">
      <path
        d={`M${x - 30} ${y} Q${x - 34} ${y - 40} ${x - 8} ${y - 64} Q${x - 6} ${y - 36} ${x + 6} ${y - 50} Q${x + 34} ${y - 30} ${x + 30} ${y} Z`}
        fill="var(--color-cta)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path
        d={`M${x - 14} ${y} Q${x - 14} ${y - 22} ${x} ${y - 34} Q${x + 14} ${y - 20} ${x + 14} ${y} Z`}
        fill="var(--color-gold)"
      />
    </Motion>
  );
}

// Kucing seukuran kucing sungguhan (sekitar sepertiga tinggi sofa).
export function Cat({
  x,
  y,
  color = "var(--color-gold)",
}: {
  x: number;
  y: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.7)`}>
      <Motion
        className="motion-safe:animate-story-swing"
        origin="0% 100%"
        duration={2.6}
      >
        <path
          d="M34 -10 Q64 -14 60 -44"
          fill="none"
          stroke={INK}
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d="M34 -10 Q64 -14 60 -44"
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </Motion>
      <ellipse cx="0" cy="-20" rx="42" ry="22" fill={color} {...OUTLINE} />
      <circle cx="-34" cy="-30" r="18" fill={color} {...OUTLINE} />
      <path
        d="M-48 -42 L-46 -58 L-36 -46 M-28 -46 L-20 -58 L-20 -42"
        fill={color}
        {...OUTLINE}
        strokeWidth={3}
      />
      <path
        d="M-42 -30 q4 4 8 0 M-30 -30 q4 4 8 0"
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
      />
    </g>
  );
}

export function WallClock({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect
        x={x - 34}
        y={y - 40}
        width="68"
        height="170"
        rx="10"
        fill="var(--color-bronze-dark)"
        {...OUTLINE}
      />
      <circle
        cx={x}
        cy={y}
        r="26"
        fill="var(--color-card)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path
        d={`M${x} ${y} V${y - 16} M${x} ${y} H${x + 12}`}
        stroke={INK}
        strokeWidth={3}
      />
      <Motion className="motion-safe:animate-story-swing" origin="50% 0%">
        <path
          d={`M${x} ${y + 30} V${y + 96}`}
          stroke="var(--color-gold)"
          strokeWidth={4}
        />
        <circle
          cx={x}
          cy={y + 104}
          r="12"
          fill="var(--color-gold)"
          {...OUTLINE}
          strokeWidth={3}
        />
      </Motion>
    </g>
  );
}

export function TableFan({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x - 30} ${y} H${x + 30} L${x + 6} ${y - 14} V${y - 60} H${x - 6} V${y - 14} Z`}
        fill="var(--color-teal)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <circle
        cx={x}
        cy={y - 90}
        r="36"
        fill="var(--color-silver-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <Motion
        className="motion-safe:animate-story-spin"
        origin="50% 50%"
        duration={0.6}
      >
        {[0, 120, 240].map((angle) => (
          <ellipse
            key={angle}
            cx={x}
            cy={y - 110}
            rx="10"
            ry="20"
            transform={`rotate(${angle} ${x} ${y - 90})`}
            fill="var(--color-teal)"
            opacity={0.75}
          />
        ))}
      </Motion>
      <circle cx={x} cy={y - 90} r="6" fill={INK} />
    </g>
  );
}

export function BirdCage({ x, y }: { x: number; y: number }) {
  // Sangkar sekitar 50 cm: digambar besar lalu dikecilkan dari titik gantungnya.
  return (
    <g transform={`translate(${x} ${y}) scale(0.6) translate(${-x} ${-y})`}>
      <path d={`M${x} ${y - 40} V${y}`} stroke={INK} strokeWidth={3} />
      <Motion
        className="motion-safe:animate-story-swing"
        origin="50% 0%"
        duration={2.4}
      >
        <path
          d={`M${x - 34} ${y + 90} V${y + 30} Q${x} ${y - 10} ${x + 34} ${y + 30} V${y + 90} Z`}
          fill="var(--color-gold-light)"
          fillOpacity={0.4}
          {...OUTLINE}
          strokeWidth={3}
        />
        <path
          d={`M${x - 17} ${y + 90} V${y + 12} M${x} ${y + 90} V${y + 6} M${x + 17} ${y + 90} V${y + 12}`}
          stroke={INK}
          strokeWidth={2}
        />
        <rect
          x={x - 40}
          y={y + 86}
          width="80"
          height="10"
          rx="3"
          fill="var(--color-bronze-dark)"
          {...OUTLINE}
          strokeWidth={3}
        />
        <circle
          cx={x}
          cy={y + 64}
          r="12"
          fill="var(--color-silver)"
          {...OUTLINE}
          strokeWidth={2.5}
        />
        <path d={`M${x + 10} ${y + 62} l8 3 -8 3`} fill="var(--color-gold)" />
      </Motion>
    </g>
  );
}

export function Firework({
  x,
  y,
  color,
  delay = 0,
}: {
  x: number;
  y: number;
  color: string;
  delay?: number;
}) {
  return (
    <Motion
      className="opacity-0 motion-safe:animate-story-firework"
      origin="50% 50%"
      delay={delay}
    >
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2;
        return (
          <path
            key={index}
            d={`M${x + Math.cos(angle) * 20} ${y + Math.sin(angle) * 20} L${x + Math.cos(angle) * 60} ${y + Math.sin(angle) * 60}`}
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
          />
        );
      })}
      <circle cx={x} cy={y} r="8" fill={color} />
    </Motion>
  );
}

// Balon selalu terikat: talinya turun ke tangan penjual atau ke tiang, tidak menggantung bebas.
export function Balloon({
  x,
  y,
  color,
  tieX,
  tieY,
  delay = 0,
}: {
  x: number;
  y: number;
  color: string;
  tieX: number;
  tieY: number;
  delay?: number;
}) {
  return (
    <>
      <path
        d={`M${x} ${y + 40} Q${(x + tieX) / 2 + 8} ${(y + tieY) / 2} ${tieX} ${tieY}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
      />
      <Motion
        className="motion-safe:animate-story-bob"
        delay={delay}
        origin="50% 100%"
        duration={4.6}
      >
        <ellipse
          cx={x}
          cy={y}
          rx="26"
          ry="32"
          fill={color}
          {...OUTLINE}
          strokeWidth={3}
        />
        <path
          d={`M${x - 6} ${y + 32} h12 l-6 8 Z`}
          fill={color}
          {...OUTLINE}
          strokeWidth={2}
        />
        <path
          d={`M${x - 12} ${y - 14} q4 -10 12 -10`}
          fill="none"
          stroke="var(--color-card)"
          strokeWidth={4}
          strokeLinecap="round"
        />
      </Motion>
    </>
  );
}

export function Crab({ x }: { x: number }) {
  return (
    <Motion
      className="motion-safe:animate-story-walk"
      duration={6}
      style={{ ["--walk-distance" as string]: "120px" }}
    >
      <g transform={`translate(${x} ${GROUND_Y + 30})`}>
        <path
          d="M-30 0 l-12 10 M-24 4 l-8 14 M30 0 l12 10 M24 4 l8 14"
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <ellipse
          cx="0"
          cy="-4"
          rx="30"
          ry="18"
          fill="var(--color-cta)"
          {...OUTLINE}
          strokeWidth={3}
        />
        <circle
          cx="-44"
          cy="-22"
          r="10"
          fill="var(--color-cta)"
          {...OUTLINE}
          strokeWidth={3}
        />
        <circle
          cx="44"
          cy="-22"
          r="10"
          fill="var(--color-cta)"
          {...OUTLINE}
          strokeWidth={3}
        />
        <path d="M-8 -22 V-32 M8 -22 V-32" stroke={INK} strokeWidth={3} />
        <circle cx="-8" cy="-34" r="4" fill={INK} />
        <circle cx="8" cy="-34" r="4" fill={INK} />
      </g>
    </Motion>
  );
}

export function WaveLines({
  top,
  count = 18,
}: {
  top: number;
  count?: number;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <Motion
          key={index}
          className="motion-safe:animate-story-drift"
          delay={-(index % 5) * 1.3}
          duration={5 + (index % 3)}
          origin="50% 50%"
        >
          <path
            d={`M${index * 180 + 30} ${top + 30 + (index % 4) * 30} q20 -14 40 0 t40 0 t40 0`}
            fill="none"
            stroke="var(--color-card)"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.7}
          />
        </Motion>
      ))}
    </>
  );
}

export function Shore({ y }: { y: number }) {
  return (
    <Motion
      className="motion-safe:animate-story-drift"
      duration={4}
      origin="50% 50%"
    >
      <path
        d={`M-60 ${y} Q100 ${y - 22} 260 ${y} T580 ${y} T900 ${y} T1220 ${y} T1540 ${y} T1860 ${y} T2180 ${y} T2500 ${y} T2820 ${y} T3140 ${y} T3460 ${y} T3780 ${y} T4100 ${y} V${y + 14} H-60 Z`}
        fill="var(--color-card)"
        opacity={0.8}
      />
    </Motion>
  );
}

export function Kelir({ x }: { x: number }) {
  return (
    <g>
      <path
        d={`M${x - 160} ${GROUND_Y} V${GROUND_Y - 250} M${x + 160} ${GROUND_Y} V${GROUND_Y - 250}`}
        stroke={INK}
        strokeWidth={12}
      />
      <rect
        x={x - 150}
        y={GROUND_Y - 250}
        width="300"
        height="170"
        fill="var(--color-gold-light)"
        {...OUTLINE}
      />
      <rect
        x={x - 150}
        y={GROUND_Y - 262}
        width="300"
        height="16"
        fill="var(--color-cta)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <Motion className="motion-safe:animate-story-sway" duration={3}>
        <path
          d={`M${x - 60} ${GROUND_Y - 90} L${x - 60} ${GROUND_Y - 150} Q${x - 60} ${GROUND_Y - 236} ${x - 20} ${GROUND_Y - 236} Q${x + 20} ${GROUND_Y - 236} ${x + 20} ${GROUND_Y - 150} L${x + 20} ${GROUND_Y - 90} Z`}
          fill={INK}
          opacity={0.8}
        />
      </Motion>
      <Motion
        className="motion-safe:animate-story-swing"
        origin="50% 100%"
        duration={2.2}
      >
        <path
          d={`M${x + 70} ${GROUND_Y - 90} V${GROUND_Y - 150} M${x + 50} ${GROUND_Y - 190} a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0 M${x + 70} ${GROUND_Y - 170} L${x + 56} ${GROUND_Y - 110} H${x + 84} Z`}
          fill={INK}
          stroke={INK}
          strokeWidth={4}
          opacity={0.8}
        />
      </Motion>
      <rect
        x={x - 170}
        y={GROUND_Y - 80}
        width="340"
        height="40"
        rx="6"
        fill="var(--color-paddy)"
        {...OUTLINE}
      />
    </g>
  );
}

export function BeachUmbrella({ x, color }: { x: number; color: string }) {
  return (
    <g>
      <ellipse
        cx={x + 20}
        cy={GROUND_Y + 10}
        rx="120"
        ry="14"
        fill={INK}
        opacity={0.14}
      />
      <path
        d={`M${x} ${GROUND_Y + 10} L${x + 20} ${GROUND_Y - 200}`}
        stroke={INK}
        strokeWidth={8}
      />
      <Motion
        className="motion-safe:animate-story-sway"
        origin="50% 100%"
        duration={3}
      >
        <path
          d={`M${x - 130} ${GROUND_Y - 170} Q${x + 20} ${GROUND_Y - 300} ${x + 170} ${GROUND_Y - 170} Q${x + 130} ${GROUND_Y - 190} ${x + 95} ${GROUND_Y - 175} Q${x + 60} ${GROUND_Y - 195} ${x + 20} ${GROUND_Y - 178} Q${x - 25} ${GROUND_Y - 195} ${x - 55} ${GROUND_Y - 175} Q${x - 90} ${GROUND_Y - 190} ${x - 130} ${GROUND_Y - 170} Z`}
          fill={color}
          {...OUTLINE}
        />
        <path
          d={`M${x + 20} ${GROUND_Y - 240} L${x - 55} ${GROUND_Y - 175} M${x + 20} ${GROUND_Y - 240} L${x + 95} ${GROUND_Y - 175}`}
          stroke="var(--color-card)"
          strokeWidth={5}
        />
      </Motion>
    </g>
  );
}

/** Lampion terbang yang naik pelan ke langit lalu menghilang, untuk malam pelepasan lampion. */
export function SkyLantern({
  x,
  y,
  delay = 0,
  duration = 9,
}: {
  x: number;
  y: number;
  delay?: number;
  duration?: number;
}) {
  return (
    <Motion
      className="opacity-0 motion-safe:animate-story-rise motion-reduce:opacity-100"
      delay={delay}
      duration={duration}
      origin="50% 50%"
    >
      <path
        d={`M${x - 20} ${y - 34} H${x + 20} L${x + 15} ${y + 10} H${x - 15} Z`}
        fill="var(--color-gold-light)"
        {...OUTLINE}
        strokeWidth={3}
      />
      <path
        d={`M${x - 10} ${y + 10} V${y + 16} H${x + 10} V${y + 10}`}
        fill="none"
        stroke={INK}
        strokeWidth={2}
      />
      <ellipse cx={x} cy={y + 18} rx="5" ry="4" fill="var(--color-cta)" />
    </Motion>
  );
}
