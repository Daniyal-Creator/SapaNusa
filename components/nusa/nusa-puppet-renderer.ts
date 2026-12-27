import type { BrowShape, PuppetFrame } from "@/lib/nusa-puppet";
import {
  getRigPartSrc,
  type NusaFace,
  type NusaJoint,
  type NusaMouth,
  type NusaRig,
  type NusaSide,
  type RigBox,
  type RigPart,
} from "@/lib/nusa-rig";
import {
  buildJointMatrices,
  IDENTITY,
  multiply,
  type Affine,
} from "@/lib/nusa-skeleton";

/** Gambar potongan, dikunci dengan alamat gambarnya. */
export type PartImages = ReadonlyMap<string, HTMLImageElement>;

/** Gambar tambahan di atas Nusa memakai transformasi panggung dan sendi yang sama, misalnya piala di tangan. */
export type PuppetOverlayDrawer = (
  context: CanvasRenderingContext2D,
  stage: Affine,
  joints: Record<NusaJoint, Affine>,
) => void;

/** Satu gambar Nusa: rig busana dan ekspresi yang dipakai, gambar potongannya, dan sikap tubuhnya. */
export type PuppetDrawing = {
  rig: NusaRig;
  images: PartImages;
  frame: PuppetFrame;
  /** Digambar di belakang semua potongan Nusa, misalnya lengan baju yang keluar dari balik badan. */
  beforeDraw?: PuppetOverlayDrawer;
  afterDraw?: PuppetOverlayDrawer;
  /** Tambalan per id potongan, digambar tepat sesudahnya dan hanya di atas potongan yang sudah ada, misalnya ujung siku. */
  seamPatches?: PartImages;
};

export type NusaPuppetRenderer = {
  render: (drawing: PuppetDrawing) => void;
  resize: (width: number, height: number) => void;
};

// Di bawah keterbukaan ini mata digambar sebagai garis lengkung (^) seperti mata terpejam senang;
// gambar mata yang dipipihkan terus malah tampak seperti garis putih.
const CLOSED_EYE_THRESHOLD = 0.3;
const LASH_WIDTH = 9;
const LASH_SPAN = 0.36;
const LASH_ARCH = 0.22;
const OUTLINE_COLOR = "#3b2418";
const DEGREES_TO_RADIANS = Math.PI / 180;

// Bagian wajah netral yang disembunyikan selama wajah ekspresi tampil.
const NEUTRAL_FACE_KINDS: ReadonlySet<RigPart["feature"]["kind"]> = new Set([
  "eye",
  "closed-eye",
  "brow",
  "mouth",
  "single-mouth",
  "face-detail",
]);

// Mulut yang hanya punya satu gambar dipanjangkan ke bawah saat berbicara sehingga tampak membuka.
const SINGLE_MOUTH_STRETCH: Record<NusaMouth, number> = {
  smile: 1,
  grin: 1,
  talk: 1.16,
  o: 1.08,
};

/** Menggambar Nusa berlapis di canvas 2D; tiap part mengikuti transformasi sendinya. */
export function createNusaPuppetRenderer(
  canvas: HTMLCanvasElement,
): NusaPuppetRenderer | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  let lastDrawing: PuppetDrawing | null = null;

  const render = (drawing: PuppetDrawing) => {
    lastDrawing = drawing;
    drawPuppet(context, drawing);
  };

  return {
    render,
    // Mengubah ukuran canvas menghapus isinya, jadi frame terakhir digambar ulang.
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      if (lastDrawing) render(lastDrawing);
    },
  };
}

function drawPuppet(
  context: CanvasRenderingContext2D,
  { rig, images, frame, beforeDraw, afterDraw, seamPatches }: PuppetDrawing,
) {
  const { width, height } = context.canvas;
  const scale = width / rig.stage.width;
  const stage: Affine = [
    scale,
    0,
    0,
    scale,
    -rig.stage.x * scale,
    -rig.stage.y * scale,
  ];
  const joints = buildJointMatrices(rig.pivots, frame.joints);
  context.setTransform(...IDENTITY);
  context.clearRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  if (beforeDraw) beforeDraw(context, stage, joints);
  const shownFace = getShownFace(rig, frame);
  for (const part of rig.parts) {
    const image = images.get(getRigPartSrc(rig, part.id));
    if (!image || !isPartShown(part, frame, shownFace)) continue;
    context.setTransform(...multiply(stage, joints[part.joint]));
    drawPart(context, part, image, frame);
    const seamPatch = seamPatches?.get(part.id);
    if (seamPatch) drawSeamPatch(context, part.box, seamPatch);
  }
  if (afterDraw) afterDraw(context, stage, joints);
}

// Busana yang belum punya gambar wajah ekspresi itu tetap memakai wajah netral yang digerakkan.
function getShownFace(rig: NusaRig, { face }: PuppetFrame): NusaFace | null {
  if (!face) return null;
  const hasFace = rig.parts.some(
    ({ feature }) => feature.kind === "face" && feature.face === face,
  );
  return hasFace ? face : null;
}

function isPartShown(
  part: RigPart,
  frame: PuppetFrame,
  shownFace: NusaFace | null,
) {
  const { feature } = part;
  if (feature.kind === "face" || feature.kind === "face-mouth") {
    return feature.face === shownFace;
  }
  if (shownFace && NEUTRAL_FACE_KINDS.has(feature.kind)) return false;
  if (feature.kind === "mouth") return feature.mouth === frame.mouth;
  if (feature.kind === "brow") return frame.brows !== null;
  if (feature.kind === "closed-eye") return isEyeClosed(frame, feature.side);
  return true;
}

function drawPart(
  context: CanvasRenderingContext2D,
  part: RigPart,
  image: HTMLImageElement,
  frame: PuppetFrame,
) {
  const { feature } = part;
  if (feature.kind === "eye") {
    const openness = frame.eyes[feature.side];
    if (openness >= CLOSED_EYE_THRESHOLD) {
      drawOpenEye(context, part, image, frame, openness);
    } else if (feature.closed !== "part") {
      drawClosedEye(context, part.box);
    }
    return;
  }
  if (feature.kind === "brow" && frame.brows) {
    drawBrow(context, part, image, frame.brows, feature.side === "left");
    return;
  }
  if (feature.kind === "single-mouth" || feature.kind === "face-mouth") {
    drawSingleMouth(context, part, image, SINGLE_MOUTH_STRETCH[frame.mouth]);
    return;
  }
  const { x, y, width, height } = part.box;
  context.drawImage(image, x, y, width, height);
}

// Tambalan hanya menutup piksel yang sudah tergambar, jadi ujung potongan tidak menonjol keluar dari siluet.
function drawSeamPatch(
  context: CanvasRenderingContext2D,
  { x, y, width, height }: RigBox,
  patch: HTMLImageElement,
) {
  context.save();
  context.globalCompositeOperation = "source-atop";
  context.drawImage(patch, x, y, width, height);
  context.restore();
}

function isEyeClosed(frame: PuppetFrame, side: NusaSide) {
  return frame.eyes[side] < CLOSED_EYE_THRESHOLD;
}

function drawOpenEye(
  context: CanvasRenderingContext2D,
  part: RigPart,
  image: HTMLImageElement,
  frame: PuppetFrame,
  openness: number,
) {
  const { x, y, width, height } = part.box;
  context.save();
  context.translate(
    x + width / 2 + frame.gaze.x,
    y + height / 2 + frame.gaze.y,
  );
  context.scale(1, openness);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  context.restore();
}

function drawClosedEye(
  context: CanvasRenderingContext2D,
  { x, y, width, height }: RigBox,
) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  context.beginPath();
  context.moveTo(centerX - width * LASH_SPAN, centerY);
  context.quadraticCurveTo(
    centerX,
    centerY - height * LASH_ARCH,
    centerX + width * LASH_SPAN,
    centerY,
  );
  context.lineWidth = LASH_WIDTH;
  context.lineCap = "round";
  context.strokeStyle = OUTLINE_COLOR;
  context.stroke();
}

// Alis kiri dan kanan saling bercermin: ujung dalam alis kiri ada di sisi kanannya.
function drawBrow(
  context: CanvasRenderingContext2D,
  part: RigPart,
  image: HTMLImageElement,
  { lift, tilt }: BrowShape,
  isLeft: boolean,
) {
  const { x, y, width, height } = part.box;
  context.save();
  context.translate(x + width / 2, y + height / 2 - lift);
  context.rotate((isLeft ? -tilt : tilt) * DEGREES_TO_RADIANS);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  context.restore();
}

// Bibir atas tetap di tempat; hanya bibir bawah yang turun-naik.
function drawSingleMouth(
  context: CanvasRenderingContext2D,
  part: RigPart,
  image: HTMLImageElement,
  stretch: number,
) {
  const { x, y, width, height } = part.box;
  context.drawImage(image, x, y, width, height * stretch);
}
