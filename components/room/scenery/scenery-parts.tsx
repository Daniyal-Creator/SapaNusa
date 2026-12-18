import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import type { TimeOfDay } from "@/lib/game/time-of-day";
import styles from "./scenery.module.css";

export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 900;
/** Garis atas tanah lapang tempat maskot berdiri. */
export const GROUND_TOP_Y = 740;

type Point = { x: number; y: number };

// Matahari terbit di timur (kiri) dan terbenam di barat (kanan); bulan tinggi di malam hari.
const CELESTIAL_POSITIONS: Record<TimeOfDay, Point> = {
  dawn: { x: 340, y: 390 },
  day: { x: 1220, y: 140 },
  dusk: { x: 1260, y: 370 },
  night: { x: 1180, y: 150 },
};
const SUN_RADIUS = 46;
const MOON_RADIUS = 34;
const CELESTIAL_GLOW_RADIUS = 190;

const STARS = [
  { x: 90, y: 60 },
  { x: 210, y: 150 },
  { x: 330, y: 70 },
  { x: 460, y: 200 },
  { x: 560, y: 90 },
  { x: 690, y: 40 },
  { x: 760, y: 170 },
  { x: 880, y: 80 },
  { x: 990, y: 210 },
  { x: 1060, y: 60 },
  { x: 1320, y: 90 },
  { x: 1410, y: 230 },
  { x: 1500, y: 70 },
  { x: 1560, y: 170 },
  { x: 140, y: 270 },
  { x: 620, y: 260 },
] as const;
const STAR_TWINKLE_STEP_SECONDS = 0.4;

const CLOUDS = [
  { y: 110, scale: 1.2, durationSeconds: 110, delaySeconds: -20 },
  { y: 190, scale: 0.8, durationSeconds: 140, delaySeconds: -90 },
  { y: 260, scale: 1, durationSeconds: 125, delaySeconds: -50 },
  { y: 150, scale: 0.6, durationSeconds: 160, delaySeconds: -130 },
] as const;

const FLOCKS = [
  { y: 230, scale: 1, delaySeconds: -8 },
  { y: 320, scale: 0.7, delaySeconds: -30 },
] as const;

const SMOKE_PUFF_COUNT = 4;
const SMOKE_PUFF_INTERVAL_SECONDS = 1.75;

// id unik untuk gradien dan clipPath; useId bisa berisi karakter yang tidak sah di url(#...).
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

function motion(durationSeconds: number, delaySeconds = 0): CssVariables {
  return {
    "--duration": `${durationSeconds}s`,
    "--delay": `${delaySeconds}s`,
  };
}

/** Variabel jeda animasi, supaya elemen yang sama tidak bergerak serempak. */
export function motionDelay(delaySeconds: number): CssVariables {
  return { "--delay": `${delaySeconds}s` };
}

export function Sky({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const skyId = useSvgId("sky");
  const glowId = useSvgId("glow");
  const { x, y } = CELESTIAL_POSITIONS[timeOfDay];

  return (
    <>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.skyTop} />
          <stop offset="0.7" className={styles.skyBottom} />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0" className={styles.glowCenter} />
          <stop offset="1" className={styles.glowEdge} />
        </radialGradient>
      </defs>
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={`url(#${skyId})`} />
      <g className={styles.stars}>
        {STARS.map((star, index) => (
          <circle
            key={`${star.x}-${star.y}`}
            cx={star.x}
            cy={star.y}
            r={index % 3 === 0 ? 3 : 2}
            className={`${styles.star} ${styles.twinkle}`}
            style={motionDelay(-index * STAR_TWINKLE_STEP_SECONDS)}
          />
        ))}
      </g>
      <circle
        cx={x}
        cy={y}
        r={CELESTIAL_GLOW_RADIUS}
        fill={`url(#${glowId})`}
      />
      <circle
        cx={x}
        cy={y}
        r={timeOfDay === "night" ? MOON_RADIUS : SUN_RADIUS}
        className={styles.celestial}
      />
    </>
  );
}

export function Clouds() {
  return CLOUDS.map((cloud) => (
    <g
      key={cloud.y}
      transform={`translate(0 ${cloud.y}) scale(${cloud.scale})`}
    >
      <g
        className={`${styles.cloud} ${styles.drift}`}
        style={motion(cloud.durationSeconds, cloud.delaySeconds)}
      >
        <ellipse cx="0" cy="0" rx="90" ry="24" />
        <ellipse cx="-38" cy="-14" rx="40" ry="26" />
        <ellipse cx="22" cy="-24" rx="48" ry="32" />
        <ellipse cx="66" cy="-8" rx="34" ry="20" />
      </g>
    </g>
  ));
}

export function Birds() {
  return FLOCKS.map((flock) => (
    <g
      key={flock.y}
      transform={`translate(0 ${flock.y}) scale(${flock.scale})`}
    >
      <g className={styles.flock} style={motionDelay(flock.delaySeconds)}>
        <Bird x={0} y={0} />
        <Bird x={34} y={-16} />
        <Bird x={62} y={6} />
      </g>
    </g>
  ));
}

function Bird({ x, y }: Point) {
  return (
    <path
      d={`M${x} ${y} q 9 -9 18 0 q 9 -9 18 0`}
      className={`${styles.bird} ${styles.flap}`}
    />
  );
}

type MistProps = { y: number; durationSeconds: number };

export function Mist({ y, durationSeconds }: MistProps) {
  return (
    <path
      d={`M-80 ${y} C 200 ${y - 26} 420 ${y + 10} 700 ${y - 14} S 1200 ${y + 14} 1680 ${y - 18} L 1680 ${y + 26} C 1300 ${y + 40} 900 ${y + 22} 600 ${y + 34} S 100 ${y + 30} -80 ${y + 30} Z`}
      className={`${styles.mistLayer} ${styles.mistDrift}`}
      style={motion(durationSeconds)}
    />
  );
}

export function Smoke({ x, y }: Point) {
  return Array.from({ length: SMOKE_PUFF_COUNT }, (_, index) => (
    <circle
      key={index}
      cx={x}
      cy={y}
      r={18}
      className={`${styles.smokePuff} ${styles.rise}`}
      style={motionDelay(-index * SMOKE_PUFF_INTERVAL_SECONDS)}
    />
  ));
}

type PlantProps = Point & {
  height: number;
  /** Ke kanan bila positif, ke kiri bila negatif. */
  lean: number;
  swaySeconds: number;
};

const PALM_FROND_ANGLES = [-160, -125, -90, -55, -20, 15, 200] as const;

export function PalmTree({ x, y, height, lean, swaySeconds }: PlantProps) {
  const top = { x: x + lean, y: y - height };
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 2)}>
      <path
        d={`M${x} ${y} Q ${x + lean * 0.2} ${y - height * 0.6} ${top.x} ${top.y}`}
        className={styles.trunk}
        strokeWidth={10}
      />
      {PALM_FROND_ANGLES.map((angle) => (
        <path
          key={angle}
          d="M0 0 C 30 -26 70 -22 98 8 C 66 -6 34 -6 0 0 Z"
          transform={`translate(${top.x} ${top.y}) rotate(${angle + 90})`}
          className={angle % 2 === 0 ? styles.leaf : styles.leafDark}
        />
      ))}
      <circle cx={top.x} cy={top.y + 6} r={7} className={styles.wood} />
    </g>
  );
}

const BANANA_LEAF_ANGLES = [-70, -40, -10, 20] as const;

export function BananaPlant({ x, y, height, lean, swaySeconds }: PlantProps) {
  const direction = Math.sign(lean) || 1;
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 3)}>
      <path
        d={`M${x} ${y} L ${x + lean} ${y - height}`}
        className={styles.trunk}
        strokeWidth={14}
      />
      {BANANA_LEAF_ANGLES.map((angle, index) => (
        <g
          key={angle}
          transform={`translate(${x + lean} ${y - height + index * 18}) scale(${direction} 1) rotate(${angle})`}
        >
          <path
            d="M0 0 C 40 -46 140 -66 210 -40 C 150 -16 70 -6 0 0 Z"
            className={index % 2 === 0 ? styles.leaf : styles.leafDark}
          />
          <path d="M0 0 C 70 -26 140 -40 205 -40" className={styles.leafRib} />
        </g>
      ))}
    </g>
  );
}

const BAMBOO_STALK_OFFSETS = [-36, -16, 0, 18, 38] as const;

export function BambooClump({ x, y, height, lean, swaySeconds }: PlantProps) {
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 4)}>
      {BAMBOO_STALK_OFFSETS.map((offset, index) => {
        const stalkHeight = height - Math.abs(offset) * 2;
        const top = {
          x: x + offset + lean * (1 + index * 0.15),
          y: y - stalkHeight,
        };
        return (
          <g key={offset}>
            <path
              d={`M${x + offset} ${y} Q ${x + offset} ${y - stalkHeight * 0.5} ${top.x} ${top.y}`}
              className={styles.bambooStalk}
            />
            {[0.25, 0.45, 0.65, 0.82].map((fraction) => (
              <path
                key={fraction}
                d={`M${x + offset - 6 + lean * fraction * fraction} ${y - stalkHeight * fraction} h 12`}
                className={styles.bambooNode}
              />
            ))}
            {[-50, -15, 25, 160, 195].map((angle) => (
              <ellipse
                key={angle}
                cx={top.x}
                cy={top.y}
                rx={42}
                ry={7}
                transform={`rotate(${angle} ${top.x} ${top.y}) translate(34 0)`}
                className={angle > 90 ? styles.leafDark : styles.leaf}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

type TreeLineProps = {
  startX: number;
  endX: number;
  baseY: number;
  radius: number;
};

// Deretan pucuk pohon di kejauhan; ukuran dan tinggi berselang-seling supaya tidak tampak seperti pola.
const TREE_SIZE_PATTERN = [1, 0.7, 0.9, 0.6, 1.1, 0.8] as const;

export function TreeLine({ startX, endX, baseY, radius }: TreeLineProps) {
  const spacing = radius * 1.3;
  const count = Math.floor((endX - startX) / spacing);
  return (
    <g className={styles.treeLine}>
      {Array.from({ length: count }, (_, index) => {
        const size = TREE_SIZE_PATTERN[index % TREE_SIZE_PATTERN.length];
        const treeRadius = radius * size;
        return (
          <circle
            key={index}
            cx={startX + index * spacing}
            cy={baseY - treeRadius * 0.6}
            r={treeRadius}
          />
        );
      })}
    </g>
  );
}

const GRASS_TUFTS: readonly Point[] = [
  { x: 380, y: 780 },
  { x: 520, y: 860 },
  { x: 690, y: 800 },
  { x: 930, y: 870 },
  { x: 1080, y: 790 },
  { x: 1230, y: 850 },
  { x: 300, y: 880 },
  { x: 1360, y: 800 },
];

/** Tanah lapang tempat maskot berdiri, dengan semak di kedua sisinya. */
export function Clearing() {
  return (
    <>
      <path
        d="M0 640 C 120 610 250 650 330 720 C 360 760 300 830 0 860 Z"
        className={styles.near}
      />
      <path
        d="M1600 650 C 1480 620 1350 660 1270 730 C 1240 770 1300 830 1600 860 Z"
        className={styles.near}
      />
      <path
        d={`M0 ${GROUND_TOP_Y + 40} C 400 ${GROUND_TOP_Y - 30} 1200 ${GROUND_TOP_Y - 30} 1600 ${GROUND_TOP_Y + 40} V ${SCENE_HEIGHT} H 0 Z`}
        className={styles.ground}
      />
      <ellipse
        cx="560"
        cy="830"
        rx="260"
        ry="34"
        className={styles.groundShade}
      />
      <ellipse
        cx="1150"
        cy="790"
        rx="200"
        ry="22"
        className={styles.groundShade}
      />
      {GRASS_TUFTS.map(({ x, y }) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y} l -6 -18 l 9 12 l 3 -22 l 6 20 l 7 -16 l -2 20 Z`}
          className={styles.leaf}
        />
      ))}
    </>
  );
}
