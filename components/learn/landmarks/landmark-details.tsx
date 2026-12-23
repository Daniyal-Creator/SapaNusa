import type { CssVariables } from "@/lib/css-variables";
import {
  IsoBlock,
  IsoFace,
  type IsoPoint,
  isoPath,
  project,
  TONES,
} from "./isometric";
import styles from "./landmarks.module.css";

/** Panjang sisi pulau rumput tempat landmark berdiri. */
export const ISLAND_SIZE = 56;
export const ISLAND_CENTER = ISLAND_SIZE / 2;
const ISLAND_THICKNESS = 4;
const CAST_SHADOW_LENGTH = 14;

const GRASS_TUFTS: readonly IsoPoint[] = [
  { u: 50, v: 3, z: 0 },
  { u: 3, v: 47, z: 0 },
  { u: 3, v: 12, z: 0 },
];
const TUFT_DELAY_SECONDS = 0.9;

function motionDelay(seconds: number): CssVariables {
  return { "--delay": `${seconds}s` };
}

/** Petak rumput melayang beserta bayangannya di tanah. */
export function Island() {
  const ground = -ISLAND_THICKNESS;
  return (
    <>
      <path
        d={isoPath([
          { u: 0, v: 0, z: ground },
          { u: -CAST_SHADOW_LENGTH, v: CAST_SHADOW_LENGTH, z: ground },
          { u: -CAST_SHADOW_LENGTH, v: ISLAND_SIZE, z: ground },
          { u: 0, v: ISLAND_SIZE, z: ground },
        ])}
        className="fill-map-dark/15"
      />
      <IsoBlock
        z={ground}
        width={ISLAND_SIZE}
        depth={ISLAND_SIZE}
        height={ISLAND_THICKNESS}
        tone={TONES.grass}
      />
    </>
  );
}

/** Rumpun rumput di tepi pulau, digambar paling akhir karena berada di depan bangunan. */
export function GrassTufts() {
  return GRASS_TUFTS.map((tuft, index) => {
    const { x, y } = project(tuft);
    return (
      <g key={`${tuft.u}-${tuft.v}`} transform={`translate(${x} ${y})`}>
        <path
          d="M-3 0Q-3.5-4-6-5.5Q-3-5.5-1.5-2Q-1.5-6.5 .5-9Q2-6 1.5-2Q3-5 6-5.5Q3.5-3 3.5 0Z"
          className={`fill-success ${styles.sway}`}
          style={motionDelay(-index * TUFT_DELAY_SECONDS)}
        />
      </g>
    );
  });
}

type StupaProps = { at: IsoPoint; scale: number };

/** Stupa berbentuk lonceng dengan sisi terang, sisi teduh, dan pucuk emas. */
export function Stupa({ at, scale }: StupaProps) {
  const { x, y } = project(at);
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      strokeLinejoin="round"
    >
      <path
        d="M-6 0Q-6.5-9 0-12Q6.5-9 6 0Q0 3-6 0Z"
        strokeWidth={1.1 / scale}
        className="fill-map-mid stroke-heading"
      />
      <path
        d="M1-11.4Q6-8.5 5.4 0Q3 1.3 0 1.5Q3-5 1-11.4Z"
        className="fill-map-dark"
      />
      <path
        d="M-3.7-1.5Q-3.9-6.5-1.5-9"
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="stroke-gold-light"
      />
      <path
        d="M-1.3-11.5L0-17.5L1.3-11.5Z"
        strokeWidth={0.8 / scale}
        className="fill-gold stroke-heading"
      />
    </g>
  );
}

/** Pucuk emas berbentuk ketupat di puncak atap. */
export function GoldFinial({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 1L-3-4L0-10L3-4Z"
        strokeLinejoin="round"
        className="fill-gold stroke-heading"
      />
      <path d="M0 0L-2-4L0-8Z" className="fill-page/70" />
    </g>
  );
}

type FaceOpeningProps = {
  side: "left" | "right";
  at: IsoPoint;
  width: number;
  height: number;
};

/** Ceruk melengkung pada dinding batu. */
export function Niche({ side, at, width, height }: FaceOpeningProps) {
  return (
    <IsoFace side={side} origin={at}>
      <path
        d={`M0 0V${-height * 0.6}Q${width / 2} ${-height * 1.3} ${width} ${-height * 0.6}V0Z`}
        className="fill-ribbon"
      />
    </IsoFace>
  );
}

/** Jendela menyala dengan kusen kayu; cahayanya berkelip pelan seperti lampu minyak. */
export function LitWindow({ side, at, width, height }: FaceOpeningProps) {
  return (
    <IsoFace side={side} origin={at}>
      <rect
        y={-height}
        width={width}
        height={height}
        strokeWidth="0.9"
        className="fill-primary stroke-heading"
      />
      <g className={styles.flicker} style={motionDelay(-at.u / 10)}>
        <rect
          x="1.2"
          y={1.2 - height}
          width={width - 2.4}
          height={height - 2.4}
          className={side === "left" ? "fill-gold-light" : "fill-gold"}
        />
      </g>
      <path
        d={`M${width / 2} 0V${-height}`}
        strokeWidth="0.8"
        className="stroke-primary"
      />
    </IsoFace>
  );
}

/** Pintu kayu dua daun. */
export function WoodenDoor({ side, at, width, height }: FaceOpeningProps) {
  return (
    <IsoFace side={side} origin={at}>
      <rect
        y={-height}
        width={width}
        height={height}
        strokeWidth="1"
        className="fill-primary stroke-heading"
      />
      <path
        d={`M${width / 2} 0V${-height}M1.5 ${-height + 1.5}V-1`}
        strokeWidth="0.8"
        className="stroke-border-deco"
      />
    </IsoFace>
  );
}

/** Lampu taman kecil dengan cahaya yang berkelip. */
export function GardenLamp({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 0V-13"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="stroke-heading"
      />
      <circle
        cy="-15"
        r="5.5"
        className={`fill-gold-light/50 ${styles.flicker}`}
        style={motionDelay(-at.u / 10)}
      />
      <circle
        cy="-15"
        r="2.6"
        strokeWidth="0.9"
        className="fill-gold-light stroke-heading"
      />
    </g>
  );
}

const SMOKE_PUFFS = [
  { offsetX: -2, radius: 4, delaySeconds: 0 },
  { offsetX: 2, radius: 5, delaySeconds: -1.8 },
  { offsetX: 0, radius: 4.5, delaySeconds: -3.6 },
] as const;

/** Asap kawah yang naik dan memudar. */
export function CraterSmoke({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`} className="fill-card">
      {SMOKE_PUFFS.map(({ offsetX, radius, delaySeconds }) => (
        <circle
          key={offsetX}
          cx={offsetX}
          cy={-radius}
          r={radius}
          className={styles.puff}
          style={motionDelay(delaySeconds)}
        />
      ))}
    </g>
  );
}
