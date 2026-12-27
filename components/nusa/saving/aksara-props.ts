import {
  getRollY,
  SHEET,
  type AksaraPosture,
} from "@/lib/saving-scene/aksara-script";
import {
  fillAndOutline,
  paintAt,
  paintSparkles,
  PROP_COLORS,
} from "./prop-painting";
import type { PropImages, SceneProps } from "./scene-props";

const DESK = { x: 142, y: 732, width: 740, height: 270 };
const SHEET_IMAGE = "sheet";
const MIN_ROLL_RADIUS = 9;
const FULL_ROLL_RADIUS = 27;
const ROLL_HALF_LENGTH = SHEET.width / 2 - 4;
const STORED_SHIFT = { x: 250, y: -110, turn: 26, shrink: 0.45 };
const FRESH_SHEET_SHIFT = -70;
const FALLEN_RIBBON = { x: 606, y: 846 };

const BOW_LOOPS =
  "M0 0C-16-30-52-30-50-6-48 16-18 12 0 0 16-30 52-30 50-6 48 16 18 12 0 0Z";
const BOW_TAILS = "M-4 2-24 40-10 34-2 44 2 6ZM4 2 24 40 10 34 2 44-2 6Z";
const FALLEN_RIBBON_PATH = "M-70 4C-50-22-30 22-8 0S34-18 44 4 66 14 78-4";

/** Bagian lembar yang belum tergulung: dari tepi atas sampai garis gulungan. */
function paintFlatSheet(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  flatHeight: number,
) {
  if (flatHeight <= 0) return;
  const x = SHEET.centerX - SHEET.width / 2;
  context.save();
  context.beginPath();
  context.rect(x - 8, SHEET.top - 8, SHEET.width + 16, flatHeight + 8);
  context.clip();
  context.drawImage(image, x, SHEET.top, SHEET.width, SHEET.height);
  context.restore();
}

function paintRoll(context: CanvasRenderingContext2D, radius: number) {
  const body = new Path2D();
  body.roundRect(
    -ROLL_HALF_LENGTH,
    -radius,
    ROLL_HALF_LENGTH * 2,
    radius * 2,
    radius * 0.6,
  );
  const shade = context.createLinearGradient(0, -radius, 0, radius);
  shade.addColorStop(0, PROP_COLORS.paperShade);
  shade.addColorStop(0.35, PROP_COLORS.paper);
  shade.addColorStop(1, PROP_COLORS.paperShade);
  fillAndOutline(context, body, shade);
  for (const side of [-1, 1]) {
    const end = new Path2D();
    end.ellipse(
      side * ROLL_HALF_LENGTH,
      0,
      radius * 0.45,
      radius,
      0,
      0,
      Math.PI * 2,
    );
    fillAndOutline(context, end, PROP_COLORS.goldLight, 5);
    const core = new Path2D();
    core.ellipse(
      side * ROLL_HALF_LENGTH,
      0,
      radius * 0.18,
      radius * 0.45,
      0,
      0,
      Math.PI * 2,
    );
    context.stroke(core);
  }
}

function paintRibbon(
  context: CanvasRenderingContext2D,
  tied: number,
  radius: number,
) {
  if (tied <= 0) return;
  const band = new Path2D();
  band.rect(-13, -radius - 2, 26, (radius * 2 + 4) * Math.min(tied * 1.6, 1));
  fillAndOutline(context, band, PROP_COLORS.ribbon, 5);
  paintAt(context, { x: 0, y: 0, scale: tied }, () => {
    fillAndOutline(context, new Path2D(BOW_TAILS), PROP_COLORS.ribbonShade, 5);
    fillAndOutline(context, new Path2D(BOW_LOOPS), PROP_COLORS.ribbon, 5);
    const knot = new Path2D();
    knot.ellipse(0, 0, 11, 10, 0, 0, Math.PI * 2);
    fillAndOutline(context, knot, PROP_COLORS.ribbon, 5);
  });
}

function paintFallenRibbon(context: CanvasRenderingContext2D, fall: number) {
  const x = SHEET.centerX + (FALLEN_RIBBON.x - SHEET.centerX) * fall;
  const y = 764 + (FALLEN_RIBBON.y - 764) * fall ** 2;
  paintAt(context, { x, y, turn: 14 * fall, alpha: fall * 5 }, () => {
    const ribbon = new Path2D(FALLEN_RIBBON_PATH);
    context.lineCap = "round";
    context.lineWidth = 20;
    context.strokeStyle = PROP_COLORS.outline;
    context.stroke(ribbon);
    context.lineWidth = 11;
    context.strokeStyle = PROP_COLORS.ribbon;
    context.stroke(ribbon);
  });
}

function paintScroll(
  context: CanvasRenderingContext2D,
  { roll, rollTurn, ribbon, stored }: AksaraPosture,
  sheet: HTMLImageElement,
) {
  const rollY = getRollY(roll);
  const visibleRoll = Math.min(Math.max(roll, 0), 1);
  const radius =
    MIN_ROLL_RADIUS +
    (FULL_ROLL_RADIUS - MIN_ROLL_RADIUS) * Math.sqrt(visibleRoll);
  if (visibleRoll < 1) {
    // Lembar menyusut lebih cepat dari gulungan supaya ujungnya habis tepat saat tergulung penuh.
    paintFlatSheet(
      context,
      sheet,
      (rollY - SHEET.top) * (1 - visibleRoll ** 6),
    );
  }
  paintAt(
    context,
    {
      x: SHEET.centerX + STORED_SHIFT.x * stored,
      y: rollY + STORED_SHIFT.y * Math.sin((stored * Math.PI) / 2),
      turn: rollTurn + STORED_SHIFT.turn * stored,
      scale: 1 - STORED_SHIFT.shrink * stored,
      alpha: 1 - stored ** 2,
    },
    () => {
      paintRoll(context, radius);
      paintRibbon(context, ribbon, radius);
    },
  );
}

// Lembar baru turun ke meja dan menjadi lembar pertama di siklus berikutnya.
function paintFreshSheet(
  context: CanvasRenderingContext2D,
  freshSheet: number,
  sheet: HTMLImageElement,
) {
  const y = FRESH_SHEET_SHIFT * (1 - freshSheet);
  paintAt(context, { x: 0, y, alpha: freshSheet }, () => {
    paintFlatSheet(context, sheet, SHEET.height);
    paintAt(context, { x: SHEET.centerX, y: getRollY(0) }, () =>
      paintRoll(context, MIN_ROLL_RADIUS),
    );
  });
}

const getSheet = (images: PropImages) => {
  const name = Object.keys(images).find((key) => key.startsWith(SHEET_IMAGE));
  return name ? images[name] : null;
};

export const AKSARA_PROPS: SceneProps<AksaraPosture> = {
  imageNames: (languageCode) => ["desk", `${SHEET_IMAGE}-${languageCode}`],
  isArmAlwaysInFront: true,
  paintBehindArms(context, posture, images) {
    context.drawImage(images.desk, DESK.x, DESK.y, DESK.width, DESK.height);
    const sheet = getSheet(images);
    if (!sheet) return;
    paintFreshSheet(context, posture.freshSheet, sheet);
  },
  paintInHands(context, posture, images) {
    const sheet = getSheet(images);
    if (!sheet) return;
    paintScroll(context, posture, sheet);
    paintFallenRibbon(context, posture.ribbonFall);
    paintSparkles(context, { x: SHEET.centerX, y: 740 }, posture.sparkle);
  },
};
