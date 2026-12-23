import { useId } from "react";
import type { CssVariables } from "@/lib/css-variables";
import type { TimeOfDay } from "@/lib/game/time-of-day";
import styles from "./scenery.module.css";

export const SCENE_WIDTH = 1600;
export const SCENE_HEIGHT = 900;
/** Garis atas tanah lapang tempat maskot berdiri. */
export const GROUND_TOP_Y = 740;

export type Point = { x: number; y: number };

// Matahari terbit di timur (kiri) dan terbenam di barat (kanan); bulan tinggi di malam hari.
const CELESTIAL_POSITIONS: Record<TimeOfDay, Point> = {
  dawn: { x: 340, y: 390 },
  day: { x: 1220, y: 140 },
  dusk: { x: 1260, y: 370 },
  night: { x: 1180, y: 150 },
};
const SUN_RADIUS = 46;
const SUN_HALO_RADIUS = 72;
const MOON_RADIUS = 34;
const CELESTIAL_GLOW_RADIUS = 260;
const MOON_CRATERS = [
  { dx: -10, dy: -8, r: 8 },
  { dx: 12, dy: 6, r: 6 },
  { dx: -4, dy: 14, r: 4 },
] as const;

// Berkas sinar matahari: segitiga tipis yang memancar dan berputar sangat pelan.
const RAY_COUNT = 12;
const RAY_LENGTH = 640;
const RAY_HALF_ANGLE_DEGREES = 2;

// Cahaya di kaki langit, paling terang saat fajar dan senja.
const HORIZON_GLOW = { y: 470, radiusX: 1100, radiusY: 200 };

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
  { x: 40, y: 190 },
  { x: 380, y: 300 },
  { x: 820, y: 290 },
  { x: 1260, y: 260 },
] as const;
const STAR_TWINKLE_STEP_SECONDS = 0.4;

const CLOUDS = [
  { y: 110, scale: 1.2, durationSeconds: 110, delaySeconds: -20 },
  { y: 190, scale: 0.8, durationSeconds: 140, delaySeconds: -90 },
  { y: 260, scale: 1, durationSeconds: 125, delaySeconds: -50 },
  { y: 150, scale: 0.6, durationSeconds: 160, delaySeconds: -130 },
  { y: 330, scale: 0.5, durationSeconds: 190, delaySeconds: -160 },
];
// Gumpalan satu awan. Bayangannya adalah salinan yang digeser ke bawah, jadi tepi bawahnya tampak lebih gelap.
const CLOUD_PUFFS = [
  { cx: 0, cy: 0, rx: 96, ry: 24 },
  { cx: -44, cy: -12, rx: 42, ry: 28 },
  { cx: 10, cy: -28, rx: 50, ry: 36 },
  { cx: 58, cy: -14, rx: 40, ry: 26 },
  { cx: 92, cy: -2, rx: 26, ry: 16 },
] as const;
const CLOUD_SHADE_OFFSET_Y = 9;

const FLOCKS = [
  { y: 230, scale: 1, delaySeconds: -8 },
  { y: 320, scale: 0.7, delaySeconds: -30 },
];

const DISTANT_FACE_OPACITY = 0.7;

const SMOKE_PUFF_COUNT = 5;
const SMOKE_PUFF_INTERVAL_SECONDS = 1.4;

const FIREFLIES = [
  { x: 260, y: 760, delaySeconds: 0 },
  { x: 420, y: 700, delaySeconds: -0.8 },
  { x: 610, y: 790, delaySeconds: -1.6 },
  { x: 980, y: 720, delaySeconds: -0.4 },
  { x: 1180, y: 780, delaySeconds: -1.2 },
  { x: 1380, y: 700, delaySeconds: -2 },
  { x: 160, y: 640, delaySeconds: -2.4 },
  { x: 1480, y: 620, delaySeconds: -1 },
] as const;
const FIREFLY_DRIFT_SECONDS = 4;

export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}

export function motion(
  durationSeconds: number,
  delaySeconds = 0,
): CssVariables {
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
  const celestial = CELESTIAL_POSITIONS[timeOfDay];
  const isNight = timeOfDay === "night";

  return (
    <>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.skyTop} />
          <stop offset="0.38" className={styles.skyMid} />
          <stop offset="0.62" className={styles.skyBottom} />
        </linearGradient>
        <radialGradient id={glowId}>
          <stop offset="0" className={styles.glowCenter} />
          <stop offset="1" className={styles.glowEdge} />
        </radialGradient>
      </defs>
      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={`url(#${skyId})`} />
      <ellipse
        cx={celestial.x}
        cy={HORIZON_GLOW.y}
        rx={HORIZON_GLOW.radiusX}
        ry={HORIZON_GLOW.radiusY}
        fill={`url(#${glowId})`}
      />
      <Stars />
      {!isNight && <SunRays center={celestial} />}
      <circle
        cx={celestial.x}
        cy={celestial.y}
        r={CELESTIAL_GLOW_RADIUS}
        fill={`url(#${glowId})`}
      />
      {isNight ? <Moon center={celestial} /> : <Sun center={celestial} />}
    </>
  );
}

function Stars() {
  return (
    <g className={styles.stars}>
      {STARS.map((star, index) => (
        <circle
          key={`${star.x}-${star.y}`}
          cx={star.x}
          cy={star.y}
          r={index % 3 === 0 ? 3 : 1.8}
          className={`${styles.star} ${styles.twinkle}`}
          style={motionDelay(-index * STAR_TWINKLE_STEP_SECONDS)}
        />
      ))}
    </g>
  );
}

function SunRays({ center }: { center: Point }) {
  const rayId = useSvgId("ray");
  const spread =
    Math.tan((RAY_HALF_ANGLE_DEGREES * Math.PI) / 180) * RAY_LENGTH;

  return (
    <>
      <defs>
        <radialGradient
          id={rayId}
          gradientUnits="userSpaceOnUse"
          cx={center.x}
          cy={center.y}
          r={RAY_LENGTH}
        >
          <stop offset="0" className={styles.rayStop} />
          <stop offset="1" className={styles.rayEnd} />
        </radialGradient>
      </defs>
      <g
        className={styles.spin}
        style={{ transformOrigin: `${center.x}px ${center.y}px` }}
        fill={`url(#${rayId})`}
      >
        {Array.from({ length: RAY_COUNT }, (_, index) => (
          <path
            key={index}
            d={`M${center.x} ${center.y} L ${center.x + RAY_LENGTH} ${center.y - spread} L ${center.x + RAY_LENGTH} ${center.y + spread} Z`}
            transform={`rotate(${(360 / RAY_COUNT) * index} ${center.x} ${center.y})`}
          />
        ))}
      </g>
    </>
  );
}

function Sun({ center }: { center: Point }) {
  return (
    <>
      <circle
        cx={center.x}
        cy={center.y}
        r={SUN_HALO_RADIUS}
        className={styles.sunHalo}
      />
      <circle
        cx={center.x}
        cy={center.y}
        r={SUN_RADIUS}
        className={styles.celestial}
      />
    </>
  );
}

function Moon({ center }: { center: Point }) {
  return (
    <>
      <circle
        cx={center.x}
        cy={center.y}
        r={MOON_RADIUS}
        className={styles.celestial}
      />
      {MOON_CRATERS.map(({ dx, dy, r }) => (
        <circle
          key={`${dx}-${dy}`}
          cx={center.x + dx}
          cy={center.y + dy}
          r={r}
          className={styles.moonCrater}
        />
      ))}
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
        <g className={styles.cloudShade}>
          {CLOUD_PUFFS.map((puff) => (
            <ellipse
              key={puff.cx}
              {...puff}
              cy={puff.cy + CLOUD_SHADE_OFFSET_Y}
            />
          ))}
        </g>
        {CLOUD_PUFFS.map((puff) => (
          <ellipse key={puff.cx} {...puff} />
        ))}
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
        <Bird x={92} y={-6} />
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

type HazeBandProps = { bottomY: number; height: number };

/** Kabut udara yang menebal ke arah kaki sebuah lapisan, supaya lapisan di belakangnya terasa jauh. */
export function HazeBand({ bottomY, height }: HazeBandProps) {
  const hazeId = useSvgId("haze");
  return (
    <>
      <defs>
        <linearGradient id={hazeId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.hazeTop} />
          <stop offset="1" className={styles.hazeBottom} />
        </linearGradient>
      </defs>
      <rect
        y={bottomY - height}
        width={SCENE_WIDTH}
        height={height}
        fill={`url(#${hazeId})`}
      />
    </>
  );
}

export function Smoke({ x, y }: Point) {
  return Array.from({ length: SMOKE_PUFF_COUNT }, (_, index) => (
    <circle
      key={index}
      cx={x}
      cy={y}
      r={20}
      className={`${styles.smokePuff} ${styles.rise}`}
      style={motionDelay(-index * SMOKE_PUFF_INTERVAL_SECONDS)}
    />
  ));
}

type MountainProps = {
  /** Garis luar gunung. */
  outline: string;
  /** Sisi kiri dan kanan puncak, diwarnai terang atau gelap sesuai arah cahaya. */
  leftFace: string;
  rightFace: string;
  className?: string;
};

export function Mountain({
  outline,
  leftFace,
  rightFace,
  className = styles.mountain,
}: MountainProps) {
  return (
    <g>
      <path d={outline} className={className} />
      {/* Gunung jauh, jadi bedanya sisi terang dan gelap dibuat lebih samar dari benda di depan. */}
      <g opacity={DISTANT_FACE_OPACITY}>
        <path d={leftFace} className={styles.faceLeft} />
        <path d={rightFace} className={styles.faceRight} />
      </g>
    </g>
  );
}

export function Fireflies() {
  return (
    <g className={styles.fireflies}>
      {FIREFLIES.map(({ x, y, delaySeconds }) => (
        <g
          key={`${x}-${y}`}
          className={styles.hover}
          style={motion(FIREFLY_DRIFT_SECONDS, delaySeconds)}
        >
          <g className={styles.blink} style={motionDelay(delaySeconds)}>
            <circle cx={x} cy={y} r={10} className={styles.fireflyGlow} />
            <circle cx={x} cy={y} r={3} className={styles.firefly} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Sudut layar sedikit digelapkan supaya perhatian tertuju ke tengah, tempat maskot berdiri. */
export function Vignette() {
  const vignetteId = useSvgId("vignette");
  return (
    <>
      <defs>
        <radialGradient id={vignetteId} cx="0.5" cy="0.55" r="0.75">
          <stop offset="0.55" className={styles.vignetteCenter} />
          <stop offset="1" className={styles.vignetteEdge} />
        </radialGradient>
      </defs>
      <rect
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        fill={`url(#${vignetteId})`}
      />
    </>
  );
}
