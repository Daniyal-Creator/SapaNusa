import type { EnvelopeFrame } from "@/lib/invitation-scene/choreography";
import {
  ENVELOPE_SIZE,
  FLAP_HEIGHT,
  FOLDED_LETTER_SIZE,
  HIDDEN_LETTER_RISE,
  LETTER_PULL_DISTANCE,
  SEAL_SIZE,
  type EnvelopeLayer,
} from "@/lib/invitation-scene/envelope";

export type EnvelopeImages = Record<EnvelopeLayer, HTMLImageElement>;

const DEGREES_TO_RADIANS = Math.PI / 180;
const QUARTER_TURN_DEG = 90;
const FULL_TURN = 2 * Math.PI;

const HALF_WIDTH = ENVELOPE_SIZE.width / 2;
const HALF_HEIGHT = ENVELOPE_SIZE.height / 2;
const SEAL_CENTER_Y = -HALF_HEIGHT + FLAP_HEIGHT - 6;
const SEAL_FALL = { spread: 60, drop: 190, hop: 40, turnDeg: 70 };

const GLOW_COLOR = "253 210 122";
const GLOW_RADIUS = 250;
const GLOW_STRENGTH = 0.85;

const MOTION_LINE_COLOR = "#7a3702";
const MOTION_LINE_WIDTH = 11;
// Garis lengkung di kedua sisi amplop; jarak dari titik tengah dan rentang sudutnya.
const MOTION_LINES = [
  { radius: 206, spanDeg: 17 },
  { radius: 232, spanDeg: 11 },
] as const;

/** Menggambar amplop di depan badan Nusa. */
export function paintEnvelope(
  context: CanvasRenderingContext2D,
  envelope: EnvelopeFrame,
  images: EnvelopeImages,
) {
  context.save();
  context.translate(envelope.center.x, envelope.center.y);
  drawMotionLines(context, envelope.motionLines);
  context.rotate(envelope.turn * DEGREES_TO_RADIANS);
  drawEnvelope(context, envelope, images);
  context.restore();
}

function drawEnvelope(
  context: CanvasRenderingContext2D,
  envelope: EnvelopeFrame,
  images: EnvelopeImages,
) {
  context.scale(1, Math.cos(envelope.flip * DEGREES_TO_RADIANS));
  if (envelope.flip > QUARTER_TURN_DEG) {
    drawAddressSide(context, images);
    return;
  }
  const flapScale = Math.cos(envelope.flapOpening * DEGREES_TO_RADIANS);
  if (flapScale < 0) drawRaisedFlap(context, images.flapInside, -flapScale);
  drawPanel(context, images.back);
  drawGlow(context, envelope.glow);
  drawFoldedLetter(context, images.foldedLetter, envelope.letterRise);
  drawPanel(context, images.front);
  if (flapScale >= 0) drawLoweredFlap(context, images.flapOutside, flapScale);
  drawSeal(context, images.seal, envelope.sealBreak);
}

function drawPanel(context: CanvasRenderingContext2D, image: HTMLImageElement) {
  const { width, height } = ENVELOPE_SIZE;
  context.drawImage(image, -HALF_WIDTH, -HALF_HEIGHT, width, height);
}

// Dari sisi alamat, tutup yang terbuka terlihat sisi luarnya.
function drawAddressSide(
  context: CanvasRenderingContext2D,
  images: EnvelopeImages,
) {
  context.save();
  context.translate(0, -HALF_HEIGHT);
  context.scale(1, -1);
  context.drawImage(
    images.flapOutside,
    -HALF_WIDTH,
    0,
    ENVELOPE_SIZE.width,
    FLAP_HEIGHT,
  );
  context.restore();
  drawPanel(context, images.address);
}

function drawRaisedFlap(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  scale: number,
) {
  const height = FLAP_HEIGHT * scale;
  context.drawImage(
    image,
    -HALF_WIDTH,
    -HALF_HEIGHT - height,
    ENVELOPE_SIZE.width,
    height,
  );
}

function drawLoweredFlap(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  scale: number,
) {
  context.drawImage(
    image,
    -HALF_WIDTH,
    -HALF_HEIGHT,
    ENVELOPE_SIZE.width,
    FLAP_HEIGHT * scale,
  );
}

function drawFoldedLetter(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rise: number,
) {
  if (rise <= HIDDEN_LETTER_RISE) return;
  const { width, height } = FOLDED_LETTER_SIZE;
  const top = -height / 2 - rise * LETTER_PULL_DISTANCE;
  context.save();
  // Bagian surat yang turun melewati dasar amplop tidak boleh terlihat.
  context.beginPath();
  context.rect(-width, top - height, width * 2, HALF_HEIGHT - top + height);
  context.clip();
  context.drawImage(image, -width / 2, top, width, height);
  context.restore();
}

function drawGlow(context: CanvasRenderingContext2D, strength: number) {
  if (strength <= 0) return;
  const gradient = context.createRadialGradient(
    0,
    -HALF_HEIGHT / 2,
    0,
    0,
    -HALF_HEIGHT / 2,
    GLOW_RADIUS,
  );
  gradient.addColorStop(0, `rgb(${GLOW_COLOR} / ${strength * GLOW_STRENGTH})`);
  gradient.addColorStop(1, `rgb(${GLOW_COLOR} / 0)`);
  context.fillStyle = gradient;
  context.fillRect(
    -GLOW_RADIUS,
    -HALF_HEIGHT / 2 - GLOW_RADIUS,
    GLOW_RADIUS * 2,
    GLOW_RADIUS * 2,
  );
}

// Segel yang dicungkil pecah menjadi dua, terpental sedikit, lalu jatuh sambil memudar.
function drawSeal(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  breakProgress: number,
) {
  if (breakProgress >= 1) return;
  const { spread, drop, hop, turnDeg } = SEAL_FALL;
  for (const side of [-1, 1]) {
    context.save();
    context.globalAlpha = 1 - breakProgress ** 2;
    context.translate(
      side * spread * breakProgress,
      SEAL_CENTER_Y + drop * breakProgress ** 2 - hop * breakProgress,
    );
    context.rotate(side * turnDeg * breakProgress * DEGREES_TO_RADIANS);
    context.beginPath();
    context.rect(
      side < 0 ? -SEAL_SIZE : 0,
      -SEAL_SIZE,
      SEAL_SIZE,
      SEAL_SIZE * 2,
    );
    context.clip();
    context.drawImage(
      image,
      -SEAL_SIZE / 2,
      -SEAL_SIZE / 2,
      SEAL_SIZE,
      SEAL_SIZE,
    );
    context.restore();
  }
}

function drawMotionLines(context: CanvasRenderingContext2D, strength: number) {
  if (strength <= 0) return;
  context.save();
  context.globalAlpha = strength;
  context.strokeStyle = MOTION_LINE_COLOR;
  context.lineWidth = MOTION_LINE_WIDTH;
  context.lineCap = "round";
  for (const { radius, spanDeg } of MOTION_LINES) {
    const span = spanDeg * DEGREES_TO_RADIANS;
    for (const facing of [0, FULL_TURN / 2]) {
      context.beginPath();
      context.arc(0, 0, radius, facing - span, facing + span);
      context.stroke();
    }
  }
  context.restore();
}
