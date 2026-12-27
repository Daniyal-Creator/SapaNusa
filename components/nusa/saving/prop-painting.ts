import type { RigPoint } from "@/lib/nusa-rig";

// Alat gambar bersama untuk benda di layar menyimpan. Warnanya mengikuti ilustrasi Nusa.

export const PROP_COLORS = {
  outline: "#3b2418",
  paper: "#fff6dd",
  paperShade: "#ecd3a0",
  ink: "#c9a27a",
  gold: "#fdb12c",
  goldLight: "#fcd27a",
  ribbon: "#b02c25",
  ribbonShade: "#8a1f1a",
} as const;

export const PROP_OUTLINE_WIDTH = 7;

const DEGREES_TO_RADIANS = Math.PI / 180;
const SPARKLE_PATH = "M0-24 6-6 24 0 6 6 0 24-6 6-24 0-6-6Z";
const SPARKLES = [
  { x: -120, y: -30, scale: 0.9 },
  { x: -64, y: -92, scale: 1.2 },
  { x: 6, y: -120, scale: 0.8 },
  { x: 74, y: -88, scale: 1.25 },
  { x: 124, y: -26, scale: 0.85 },
] as const;

type Placement = RigPoint & { turn?: number; scale?: number; alpha?: number };

/** Menggambar di sekitar titik asal yang sudah digeser, diputar, diskalakan, dan dipudarkan. */
export function paintAt(
  context: CanvasRenderingContext2D,
  { x, y, turn = 0, scale = 1, alpha = 1 }: Placement,
  paint: () => void,
) {
  if (scale <= 0 || alpha <= 0) return;
  context.save();
  context.translate(x, y);
  context.rotate(turn * DEGREES_TO_RADIANS);
  context.scale(scale, scale);
  context.globalAlpha *= Math.min(alpha, 1);
  paint();
  context.restore();
}

export function fillAndOutline(
  context: CanvasRenderingContext2D,
  path: Path2D,
  fill: string | CanvasGradient,
  lineWidth = PROP_OUTLINE_WIDTH,
) {
  context.lineJoin = "round";
  context.lineCap = "round";
  context.fillStyle = fill;
  context.fill(path);
  context.lineWidth = lineWidth;
  context.strokeStyle = PROP_COLORS.outline;
  context.stroke(path);
}

/** Percikan bintang yang menyebar lalu memudar saat benda berhasil disimpan; 0 dan 1 tidak terlihat. */
export function paintSparkles(
  context: CanvasRenderingContext2D,
  center: RigPoint,
  progress: number,
) {
  if (progress <= 0 || progress >= 1) return;
  const spread = 0.45 + 0.55 * Math.sqrt(progress);
  const star = new Path2D(SPARKLE_PATH);
  for (const { x, y, scale } of SPARKLES) {
    paintAt(
      context,
      {
        x: center.x + x * spread,
        y: center.y + y * spread,
        scale: scale * Math.sin(progress * Math.PI),
      },
      () => fillAndOutline(context, star, PROP_COLORS.gold, 4),
    );
  }
}

const QUESTION_CURVE = "M-18-14a18 18 0 1 1 26 16c-6 3-8 7-8 14";
const QUESTION_DOT = "M0 34h.01";
const QUESTION_POINT = { x: 782, y: 58 };
const QUESTION_TURN = 12;
const QUESTION_SCALE = 1.7;
const QUESTION_BOB = { heightPx: 5, periodMs: 2200 };

/** Tanda tanya di atas kepala Nusa yang mengambang pelan. */
export function paintQuestionMark(
  context: CanvasRenderingContext2D,
  visibility: number,
  clockMs: number,
) {
  const bob =
    Math.sin((clockMs / QUESTION_BOB.periodMs) * 2 * Math.PI) *
    QUESTION_BOB.heightPx;
  paintAt(
    context,
    {
      x: QUESTION_POINT.x,
      y: QUESTION_POINT.y + bob,
      turn: QUESTION_TURN,
      scale: visibility * QUESTION_SCALE,
      alpha: visibility * 2,
    },
    () => {
      const mark = new Path2D(`${QUESTION_CURVE}${QUESTION_DOT}`);
      context.lineCap = "round";
      context.lineWidth = 20;
      context.strokeStyle = PROP_COLORS.outline;
      context.stroke(mark);
      context.lineWidth = 11;
      context.strokeStyle = PROP_COLORS.gold;
      context.stroke(mark);
    },
  );
}
