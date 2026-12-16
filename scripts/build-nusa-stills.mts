// Merakit gambar diam Nusa (wajah senang, mata melek, senyum) untuk tiap busana dari potongan rig-nya,
// supaya bagian landing cukup memuat satu gambar kecil, bukan seluruh potongan rig.
// Gambar asli busana ~418 px yang diperbesar, jadi hasilnya dipertajam ringan. Potongan asli tidak diubah.
// Jalankan: npx tsx scripts/build-nusa-stills.mts
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import {
  ARTICULATED_OUTFITS,
  COSTUME_OUTFITS,
  DEFAULT_OUTFIT,
  getNusaRig,
  getOutfitStillSrc,
  OUTFIT_STILL_SIZE,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import { getRigPartSrc, type NusaRig, type RigPart } from "@/lib/nusa-rig";

const PUBLIC_DIR = "public";
const STILL_MOUTH = "smile";
const WEBP_QUALITY = 90;
const SHARPEN_SIGMA = 0.6;
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

const ALL_OUTFITS: readonly NusaOutfit[] = [
  ...ARTICULATED_OUTFITS,
  ...COSTUME_OUTFITS,
];

// Gambar diam memakai wajah netral: mata melek dan satu mulut senyum. Mata terpejam, mulut bicara,
// dan wajah ekspresi disembunyikan.
const HIDDEN_IN_STILL: ReadonlySet<RigPart["feature"]["kind"]> = new Set([
  "closed-eye",
  "face",
  "face-mouth",
]);

function isShownInStill({ feature }: RigPart): boolean {
  if (feature.kind === "mouth") return feature.mouth === STILL_MOUTH;
  return !HIDDEN_IN_STILL.has(feature.kind);
}

async function renderPart(
  rig: NusaRig,
  part: RigPart,
): Promise<OverlayOptions> {
  const { x, y, width, height } = part.box;
  const input = await sharp(`${PUBLIC_DIR}${getRigPartSrc(rig, part.id)}`)
    .resize(width, height, { fit: "fill" })
    .toBuffer();
  return {
    input,
    left: Math.round(x - rig.stage.x),
    top: Math.round(y - rig.stage.y),
  };
}

async function buildStill(outfit: NusaOutfit) {
  const rig = getNusaRig(outfit, "happy");
  const overlays = await Promise.all(
    rig.parts.filter(isShownInStill).map((part) => renderPart(rig, part)),
  );
  const stage = await sharp({
    create: {
      width: rig.stage.width,
      height: rig.stage.height,
      channels: 4,
      background: TRANSPARENT,
    },
  })
    .composite(overlays)
    .png()
    .toBuffer();

  await sharp(stage)
    .resize(OUTFIT_STILL_SIZE.width, OUTFIT_STILL_SIZE.height)
    .sharpen({ sigma: SHARPEN_SIGMA })
    .webp({ quality: WEBP_QUALITY })
    .toFile(`${PUBLIC_DIR}${getOutfitStillSrc(outfit)}`);
}

mkdirSync(dirname(`${PUBLIC_DIR}${getOutfitStillSrc(DEFAULT_OUTFIT)}`), {
  recursive: true,
});
await Promise.all(ALL_OUTFITS.map(buildStill));
