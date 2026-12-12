import type { BrowShape, PuppetFrame } from "@/lib/nusa-puppet";
import { RIG_PARTS, RIG_STAGE, type RigPart } from "@/lib/nusa-rig";
import {
  buildJointMatrices,
  IDENTITY,
  multiply,
  type Affine,
} from "@/lib/nusa-skeleton";

export type PartImages = ReadonlyMap<string, HTMLImageElement>;

export type NusaPuppetRenderer = {
  render: (frame: PuppetFrame) => void;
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

/** Menggambar Nusa berlapis di canvas 2D; tiap part mengikuti transformasi sendinya. */
export function createNusaPuppetRenderer(
  canvas: HTMLCanvasElement,
  images: PartImages,
): NusaPuppetRenderer | null {
  const context = canvas.getContext("2d");
  if (!context) return null;
  let lastFrame: PuppetFrame | null = null;

  const render = (frame: PuppetFrame) => {
    lastFrame = frame;
    drawFrame(context, images, frame);
  };

  return {
    render,
    // Mengubah ukuran canvas menghapus isinya, jadi frame terakhir digambar ulang.
    resize(width, height) {
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      if (lastFrame) render(lastFrame);
    },
  };
}

function drawFrame(
  context: CanvasRenderingContext2D,
  images: PartImages,
  frame: PuppetFrame,
) {
  const { width, height } = context.canvas;
  const scale = width / RIG_STAGE.width;
  const stage: Affine = [
    scale,
    0,
    0,
    scale,
    -RIG_STAGE.x * scale,
    -RIG_STAGE.y * scale,
  ];
  const joints = buildJointMatrices(frame.joints);
  context.setTransform(...IDENTITY);
  context.clearRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  for (const part of RIG_PARTS) {
    const image = images.get(part.id);
    if (!image || !isPartShown(part, frame)) continue;
    context.setTransform(...multiply(stage, joints[part.joint]));
    drawPart(context, part, image, frame);
  }
}

function isPartShown(part: RigPart, frame: PuppetFrame) {
  const { feature } = part;
  if (feature.kind === "mouth") return feature.mouth === frame.mouth;
  if (feature.kind === "brow") return frame.brows !== null;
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
    drawEye(context, part, image, frame, frame.eyes[feature.side]);
    return;
  }
  if (feature.kind === "brow" && frame.brows) {
    drawBrow(context, part, image, frame.brows, feature.side === "left");
    return;
  }
  const { x, y, width, height } = part.box;
  context.drawImage(image, x, y, width, height);
}

function drawEye(
  context: CanvasRenderingContext2D,
  part: RigPart,
  image: HTMLImageElement,
  frame: PuppetFrame,
  openness: number,
) {
  const { x, y, width, height } = part.box;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  if (openness < CLOSED_EYE_THRESHOLD) {
    drawClosedEye(context, centerX, centerY, width, height);
    return;
  }
  context.save();
  context.translate(centerX + frame.gaze.x, centerY + frame.gaze.y);
  context.scale(1, openness);
  context.drawImage(image, -width / 2, -height / 2, width, height);
  context.restore();
}

function drawClosedEye(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  width: number,
  height: number,
) {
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
