import type { ReactNode } from "react";

/** Kemiringan sumbu datar: setiap 1 satuan ke samping turun atau naik sebesar rasio ini. */
const AXIS_SLOPE = 0.42;
const OUTLINE_WIDTH = 1.3;
const RIM_LIGHT_WIDTH = 0.9;
const COURSE_WIDTH = 0.6;

/**
 * Titik di ruang isometrik. Titik asal berada di sudut paling depan: `u` menjauh ke kiri-belakang,
 * `v` menjauh ke kanan-belakang, dan `z` naik ke atas.
 */
export type IsoPoint = { u: number; v: number; z: number };

/** Warna tiga sisi balok. Cahaya datang dari kiri, jadi sisi kanan selalu yang paling gelap. */
export type Tone = { top: string; left: string; right: string };

export const TONES = {
  stone: {
    top: "fill-gold-light",
    left: "fill-border-deco",
    right: "fill-accent-brown",
  },
  paleStone: {
    top: "fill-surface-strong",
    left: "fill-highlight",
    right: "fill-bronze",
  },
  darkStone: {
    top: "fill-border-deco",
    left: "fill-map-mid",
    right: "fill-map-dark",
  },
  wood: {
    top: "fill-bronze",
    left: "fill-accent-brown",
    right: "fill-primary",
  },
  wall: {
    top: "fill-card",
    left: "fill-card",
    right: "fill-card-shadow",
  },
  gold: {
    top: "fill-gold-light",
    left: "fill-gold",
    right: "fill-map-mid",
  },
  grass: {
    top: "fill-paddy-light",
    left: "fill-paddy",
    right: "fill-success",
  },
} as const satisfies Record<string, Tone>;

function round(value: number): number {
  return Number(value.toFixed(2));
}

export function project({ u, v, z }: IsoPoint): { x: number; y: number } {
  return { x: round(v - u), y: round(-(u + v) * AXIS_SLOPE - z) };
}

export function isoPath(points: readonly IsoPoint[], isClosed = true): string {
  const corners = points.map((point) => {
    const { x, y } = project(point);
    return `${x} ${y}`;
  });
  return `M${corners.join("L")}${isClosed ? "Z" : ""}`;
}

type IsoBlockProps = Partial<IsoPoint> & {
  /** Panjang di sepanjang sumbu `u` (sisi kiri yang terkena cahaya). */
  width: number;
  /** Panjang di sepanjang sumbu `v` (sisi kanan yang teduh). */
  depth: number;
  height: number;
  /** Seberapa jauh sisi atas menyempit di tiap ujung, untuk atap dan undakan. */
  insetU?: number;
  insetV?: number;
  tone: Tone;
  /** Jumlah garis lapisan genteng, ijuk, atau batu. */
  courses?: number;
  /** Garis tepi yang lebih tipis untuk bagian kecil seperti anak tangga. */
  outlineWidth?: number;
};

/** Balok atau limas terpancung dengan sisi atas, kiri, dan kanan yang berbeda terang. */
export function IsoBlock({
  u = 0,
  v = 0,
  z = 0,
  width,
  depth,
  height,
  insetU = 0,
  insetV = 0,
  tone,
  courses = 0,
  outlineWidth = OUTLINE_WIDTH,
}: IsoBlockProps) {
  const outlineAt = (ratio: number) => {
    const nearU = u + insetU * ratio;
    const nearV = v + insetV * ratio;
    const farU = u + width - insetU * ratio;
    const farV = v + depth - insetV * ratio;
    const level = z + height * ratio;
    return {
      front: { u: nearU, v: nearV, z: level },
      left: { u: farU, v: nearV, z: level },
      right: { u: nearU, v: farV, z: level },
      back: { u: farU, v: farV, z: level },
    };
  };
  const base = outlineAt(0);
  const top = outlineAt(1);

  return (
    <g
      strokeWidth={outlineWidth}
      strokeLinejoin="round"
      className="stroke-heading"
    >
      <path
        d={isoPath([base.left, base.front, top.front, top.left])}
        className={tone.left}
      />
      <path
        d={isoPath([base.front, base.right, top.right, top.front])}
        className={tone.right}
      />
      <path
        d={isoPath([top.front, top.right, top.back, top.left])}
        className={tone.top}
      />
      {Array.from({ length: courses }, (_, index) => {
        const { left, front, right } = outlineAt((index + 1) / (courses + 1));
        return (
          <path
            key={index}
            d={isoPath([left, front, right], false)}
            fill="none"
            strokeWidth={COURSE_WIDTH}
            opacity="0.5"
          />
        );
      })}
      <path
        d={isoPath([top.left, top.front], false)}
        fill="none"
        strokeWidth={RIM_LIGHT_WIDTH}
        strokeLinecap="round"
        className="stroke-page"
        opacity="0.75"
      />
    </g>
  );
}

type CenteredBlockProps = Omit<
  IsoBlockProps,
  "u" | "v" | "width" | "depth" | "insetU" | "insetV"
> & {
  centerU: number;
  centerV: number;
  halfSize: number;
  inset?: number;
};

/** Balok berdenah persegi yang diletakkan dari titik tengahnya, untuk bangunan bertingkat. */
export function CenteredBlock({
  centerU,
  centerV,
  halfSize,
  inset = 0,
  ...block
}: CenteredBlockProps) {
  return (
    <IsoBlock
      {...block}
      u={centerU - halfSize}
      v={centerV - halfSize}
      width={halfSize * 2}
      depth={halfSize * 2}
      insetU={inset}
      insetV={inset}
    />
  );
}

type IsoFaceProps = {
  side: "left" | "right";
  /** Sudut kiri bawah bidang. */
  origin: IsoPoint;
  children: ReactNode;
};

/** Bidang tegak yang dimiringkan mengikuti sisi balok. Isinya digambar tampak depan: x ke kanan, y negatif ke atas. */
export function IsoFace({ side, origin, children }: IsoFaceProps) {
  const { x, y } = project(origin);
  const slope = side === "left" ? AXIS_SLOPE : -AXIS_SLOPE;
  return <g transform={`matrix(1 ${slope} 0 1 ${x} ${y})`}>{children}</g>;
}

type ExtrudedEdgeProps = {
  pathData: string;
  origin: IsoPoint;
  thickness: number;
  edgeClassName: string;
};

/** Ketebalan di belakang benda pipih (gunungan, kujang) yang menghadap kiri. */
export function ExtrudedEdge({
  pathData,
  origin,
  thickness,
  edgeClassName,
}: ExtrudedEdgeProps) {
  return Array.from({ length: thickness + 1 }, (_, index) => (
    <IsoFace
      key={index}
      side="left"
      origin={{ ...origin, v: origin.v + thickness - index }}
    >
      <path
        d={pathData}
        strokeWidth={index === 0 ? OUTLINE_WIDTH * 2 : 0}
        strokeLinejoin="round"
        className={`${edgeClassName} stroke-heading`}
      />
    </IsoFace>
  ));
}
