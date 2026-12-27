import { featherElbows } from "@/components/leaderboard/feather-elbows";
import {
  createNusaPuppetRenderer,
  type PartImages,
  type PuppetOverlayDrawer,
} from "@/components/nusa/nusa-puppet-renderer";
import { loadImage } from "@/hooks/use-nusa-puppet";
import {
  getArmOverlayRig,
  getDuelSharePuppetFrame,
  getExpandedStage,
  type DuelSharePose,
  type SceneMascotPlan,
} from "@/lib/duel-share-poses";
import {
  getNusaRig,
  isArticulatedOutfit,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import type { NusaPose } from "@/lib/onboarding-mascot";
import { getRigPartSrc, type NusaRig, type RigBox } from "@/lib/nusa-rig";
import type { DuelMascotArt, MascotRole } from "@/lib/duel-share-art";
import { applyAffine, multiply } from "@/lib/nusa-skeleton";

// Lebar panggung rig dalam piksel gambar adegan: cukup tajam untuk maskot selebar ±600 px di kartu 1080 px.
const PIXELS_PER_STAGE = 900;
// Kanvas kerja lebar agar maskot yang rebah dan tangan yang terentang tidak terpotong sebelum dirapikan.
const WORK_WIDTH = PIXELS_PER_STAGE * 4;
const WORK_HEIGHT = PIXELS_PER_STAGE * 3;
const WORK_FOOT_X = PIXELS_PER_STAGE * 1.4;
const WORK_FOOT_Y = PIXELS_PER_STAGE * 2.2;
const OPAQUE_ALPHA = 24;

// Busana daerah yang digambar utuh tidak bersendi; pilih gambar ekspresinya menurut pose.
const COSTUME_POSE: Record<DuelSharePose, NusaPose> = {
  victory: "cheer",
  "knocked-down": "sad",
  "hug-left": "happy",
  "hug-right": "happy",
};

type LoadedRig = { rig: NusaRig; images: PartImages; seamPatches?: PartImages };

async function loadRig(
  outfit: NusaOutfit,
  pose: DuelSharePose,
): Promise<LoadedRig> {
  const rig = getNusaRig(outfit, COSTUME_POSE[pose]);
  const entries = await Promise.all(
    rig.parts.map(async (part) => {
      const src = getRigPartSrc(rig, part.id);
      return [src, await loadImage(src)] as const;
    }),
  );
  const images = new Map(entries);
  if (!isArticulatedOutfit(outfit)) return { rig, images };
  // Siku dipudarkan agar lengan yang terangkat tinggi tidak tampak terpotong.
  return { rig, ...(await featherElbows(rig, images)) };
}

type Bounds = { left: number; top: number; right: number; bottom: number };

function findOpaqueBounds(canvas: HTMLCanvasElement): Bounds | null {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  const { width, height } = canvas;
  const { data } = context.getImageData(0, 0, width, height);
  let bounds: Bounds | null = null;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] < OPAQUE_ALPHA) continue;
      bounds ??= { left: x, top: y, right: x, bottom: y };
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = y;
    }
  }
  return bounds;
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/** Menggambar satu maskot berpose di kanvasnya sendiri; titik kakinya ikut dikembalikan. */
function paintMascot(
  { rig, images, seamPatches }: LoadedRig,
  layer: SceneMascotPlan,
  afterDraw?: PuppetOverlayDrawer,
) {
  const stage = getExpandedStage(rig);
  const scale = PIXELS_PER_STAGE / rig.stage.width;
  const canvas = createCanvas(
    Math.round(stage.width * scale),
    Math.round(stage.height * scale),
  );
  const shownRig = layer.armOverlay ? getArmOverlayRig(rig, layer.pose) : rig;
  createNusaPuppetRenderer(canvas)?.render({
    rig: { ...shownRig, stage },
    images,
    seamPatches,
    frame: getDuelSharePuppetFrame(layer.pose),
    afterDraw,
  });
  const foot = {
    x: (rig.pivots.body.x - stage.x) * scale,
    y: (rig.pivots.body.y - stage.y) * scale,
  };
  return { canvas, foot };
}

// Bintang pusing berputar di atas kepala maskot yang jatuh.
const DIZZY_STAR_COUNT = 3;
const DIZZY_ORBIT = { radiusX: 0.34, radiusY: 0.1, lift: 0.36 };
const DIZZY_STAR_SIZE = 0.07;
const DIZZY_STAR_FILL = "#f5c542";
const DIZZY_STAR_OUTLINE = "#3b2418";

function drawStar(context: CanvasRenderingContext2D, size: number) {
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const radius = point % 2 === 0 ? size : size * 0.45;
    const angle = (point * Math.PI) / 5 - Math.PI / 2;
    context.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  context.closePath();
  context.fill();
  context.stroke();
}

// Mata berputar-putar: bola mata ditutup putih bergaris tepi, lalu digambari spiral.
const SWIRL_TURNS = 2.4;
const SWIRL_STEPS = 60;
const EYE_WHITE = "#fffaf0";

function drawSwirlEye(context: CanvasRenderingContext2D, box: RigBox) {
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const radiusX = box.width * 0.42;
  const radiusY = box.height * 0.42;
  context.beginPath();
  context.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fillStyle = EYE_WHITE;
  context.fill();
  context.lineWidth = box.width * 0.06;
  context.strokeStyle = DIZZY_STAR_OUTLINE;
  context.stroke();
  context.beginPath();
  for (let step = 0; step <= SWIRL_STEPS; step += 1) {
    const progress = step / SWIRL_STEPS;
    const angle = progress * SWIRL_TURNS * Math.PI * 2;
    context.lineTo(
      centerX + Math.cos(angle) * radiusX * 0.8 * progress,
      centerY + Math.sin(angle) * radiusY * 0.8 * progress,
    );
  }
  context.lineWidth = box.width * 0.07;
  context.lineCap = "round";
  context.stroke();
}

function createKnockoutDrawer(rig: NusaRig): PuppetOverlayDrawer {
  const head = rig.parts.find(({ id }) => id === "head")?.box;
  const eyes = rig.parts.filter(({ feature }) => feature.kind === "eye");
  return (context, stage, joints) => {
    if (!head) return;
    const headMatrix = multiply(stage, joints.head);
    context.save();
    context.setTransform(...headMatrix);
    for (const eye of eyes) drawSwirlEye(context, eye.box);
    context.restore();
    const centerX = head.x + head.width / 2;
    const centerY = head.y + head.height / 2;
    const unit = head.width;
    context.save();
    context.fillStyle = DIZZY_STAR_FILL;
    context.strokeStyle = DIZZY_STAR_OUTLINE;
    context.lineJoin = "round";
    for (let index = 0; index < DIZZY_STAR_COUNT; index += 1) {
      const angle = (index / DIZZY_STAR_COUNT) * Math.PI * 2 + 0.4;
      const point = applyAffine(
        headMatrix,
        centerX + Math.cos(angle) * unit * DIZZY_ORBIT.radiusX,
        centerY -
          unit * DIZZY_ORBIT.lift +
          Math.sin(angle) * unit * DIZZY_ORBIT.radiusY,
      );
      const pixelUnit = Math.hypot(headMatrix[0], headMatrix[1]) * unit;
      context.setTransform(1, 0, 0, 1, point.x, point.y);
      context.lineWidth = pixelUnit * 0.012;
      drawStar(context, pixelUnit * DIZZY_STAR_SIZE);
    }
    context.restore();
  };
}

type PaintedLayer = { role: MascotRole; bounds: Bounds | null };

/** Merakit maskot berpose berbusana pemain menjadi satu gambar transparan yang dipangkas rapat. */
export async function paintDuelScene(
  layers: readonly SceneMascotPlan[],
  outfit: NusaOutfit,
): Promise<DuelMascotArt | null> {
  const loadedRigs = await Promise.all(
    layers.map((layer) => loadRig(outfit, layer.pose)),
  );
  const work = createCanvas(WORK_WIDTH, WORK_HEIGHT);
  const context = work.getContext("2d");
  if (!context) return null;
  // Tangan rangkulan ikut letak maskot pemiliknya, bukan diletakkan sendiri di tanah.
  const roleTops = new Map<MascotRole, number>();
  const painted: PaintedLayer[] = layers.map((layer, index) => {
    const loaded = loadedRigs[index];
    const dizzyStars =
      layer.pose === "knocked-down"
        ? createKnockoutDrawer(loaded.rig)
        : undefined;
    const { canvas, foot } = paintMascot(loaded, layer, dizzyStars);
    const own = findOpaqueBounds(canvas);
    const left = WORK_FOOT_X + layer.footX * PIXELS_PER_STAGE - foot.x;
    // Titik terendah gambar (kaki, atau punggung yang rebah) diletakkan tepat di garis tanah.
    const top = layer.armOverlay
      ? (roleTops.get(layer.role) ?? WORK_FOOT_Y - foot.y)
      : WORK_FOOT_Y - (own?.bottom ?? foot.y);
    context.drawImage(canvas, left, top);
    if (layer.armOverlay) return { role: layer.role, bounds: null };
    roleTops.set(layer.role, top);
    return {
      role: layer.role,
      bounds: own && {
        left: own.left + left,
        right: own.right + left,
        top: own.top + top,
        bottom: own.bottom + top,
      },
    };
  });
  const sceneBounds = findOpaqueBounds(work);
  if (!sceneBounds) return null;
  return cropScene(work, sceneBounds, painted);
}

function cropScene(
  work: HTMLCanvasElement,
  bounds: Bounds,
  painted: readonly PaintedLayer[],
): DuelMascotArt | null {
  const width = bounds.right - bounds.left + 1;
  const height = bounds.bottom - bounds.top + 1;
  const output = createCanvas(width, height);
  const context = output.getContext("2d");
  if (!context) return null;
  context.drawImage(work, -bounds.left, -bounds.top);
  const anchors: DuelMascotArt["anchors"] = {};
  for (const { role, bounds: own } of painted) {
    if (!own) continue;
    anchors[role] = {
      centerX: ((own.left + own.right) / 2 - bounds.left) / width,
      top: (own.top - bounds.top) / height,
    };
  }
  return { src: output.toDataURL("image/png"), width, height, anchors };
}
