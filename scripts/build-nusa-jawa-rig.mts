// Memotong 20 lapisan Nusa Jawa (kanvas 2048² yang semuanya ditaruh di titik 0,0) menjadi potongan
// rig ringan: tiap lapisan diperkecil 0,5× lalu dipangkas ke kotak isinya. Kotak tiap potongan
// dicetak supaya bisa disalin ke JAWA_PARTS di lib/nusa-rig.ts.
// Jalankan: npx tsx scripts/build-nusa-jawa-rig.mts <folder PNG_2048>
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const OUTPUT_DIR = "public/nusa/jawa-rig";
const SOURCE_SIZE = 2048;
const RIG_SIZE = 1024;
const WEBP_QUALITY = 90;
// Isi yang hampir transparan (bayangan antialias) ikut dipangkas, tapi tepinya tetap disisakan sedikit.
const ALPHA_THRESHOLD = 4;
const CROP_PADDING = 2;
// Remah piksel lepas di sekitar gambar (sisa penghapusan latar) terlihat sebagai bintik saat potongan diputar.
const MIN_ISLAND_PIXELS = 48;
const CHANNELS = 4;
const ALPHA_OFFSET = 3;

// Nama berkas sumber → id potongan, urut dari belakang ke depan.
const LAYERS: readonly (readonly [string, string])[] = [
  ["01_Ekor", "tail"],
  ["02_Kaki_Kiri_Gambar", "leg-left"],
  ["03_Kaki_Kanan_Gambar", "leg-right"],
  ["04_Jarik_Batik", "jarik"],
  ["05_Lengan_Bawah_dan_Tangan_Kiri_Gambar", "forearm-left"],
  ["06_Lengan_Bawah_dan_Tangan_Kanan_Gambar", "forearm-right"],
  ["07_Lengan_Atas_Kiri_Gambar", "upper-arm-left"],
  ["08_Lengan_Atas_Kanan_Gambar", "upper-arm-right"],
  ["09_Leher", "neck"],
  ["10_Torso_Beskap", "torso"],
  ["11_Kepala_Wajah_Polos", "head"],
  ["12_Blangkon", "blangkon"],
  ["13_Mata_Kiri_Gambar", "eye-left"],
  ["14_Mata_Kanan_Gambar", "eye-right"],
  ["15_Alis_Kiri_Gambar", "brow-left"],
  ["16_Alis_Kanan_Gambar", "brow-right"],
  ["17_Mulut_Senyum_Tertutup", "mouth-smile"],
  ["18_Mulut_Terbuka_Bicara", "mouth-talk"],
  ["19_Mulut_O", "mouth-o"],
  ["20_Mulut_Senyum_Lebar", "mouth-grin"],
];

type Box = { left: number; top: number; width: number; height: number };

function isOpaque(pixels: Buffer, index: number) {
  return pixels[index * CHANNELS + ALPHA_OFFSET] > ALPHA_THRESHOLD;
}

function collectIsland(
  pixels: Buffer,
  size: number,
  start: number,
  visited: Uint8Array,
) {
  const island = [start];
  visited[start] = 1;
  for (let cursor = 0; cursor < island.length; cursor++) {
    const index = island[cursor];
    const x = index % size;
    const neighbours = [
      x > 0 ? index - 1 : -1,
      x < size - 1 ? index + 1 : -1,
      index - size,
      index + size,
    ];
    for (const neighbour of neighbours) {
      if (neighbour < 0 || neighbour >= size * size || visited[neighbour])
        continue;
      if (!isOpaque(pixels, neighbour)) continue;
      visited[neighbour] = 1;
      island.push(neighbour);
    }
  }
  return island;
}

/** Menghapus pulau piksel kecil yang terlepas dari gambar utama (mengubah `pixels`). */
function removeLooseSpecks(pixels: Buffer, size: number) {
  const visited = new Uint8Array(size * size);
  for (let index = 0; index < size * size; index++) {
    if (visited[index] || !isOpaque(pixels, index)) continue;
    const island = collectIsland(pixels, size, index, visited);
    if (island.length >= MIN_ISLAND_PIXELS) continue;
    for (const speck of island) pixels[speck * CHANNELS + ALPHA_OFFSET] = 0;
  }
}

function findContentBox(pixels: Buffer, size: number): Box {
  let minX = size;
  let minY = size;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!isOpaque(pixels, y * size + x)) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  const left = Math.max(minX - CROP_PADDING, 0);
  const top = Math.max(minY - CROP_PADDING, 0);
  return {
    left,
    top,
    width: Math.min(maxX + CROP_PADDING, size - 1) - left + 1,
    height: Math.min(maxY + CROP_PADDING, size - 1) - top + 1,
  };
}

async function buildPart(sourceDir: string, sourceName: string, id: string) {
  const pixels = await sharp(`${sourceDir}/${sourceName}.png`)
    .resize(RIG_SIZE, RIG_SIZE)
    .ensureAlpha()
    .raw()
    .toBuffer();
  removeLooseSpecks(pixels, RIG_SIZE);
  const box = findContentBox(pixels, RIG_SIZE);
  await sharp(pixels, {
    raw: { width: RIG_SIZE, height: RIG_SIZE, channels: CHANNELS },
  })
    .extract(box)
    .webp({ quality: WEBP_QUALITY, alphaQuality: WEBP_QUALITY })
    .toFile(`${OUTPUT_DIR}/${id}.webp`);
  return `${id}: [${box.left}, ${box.top}, ${box.width}, ${box.height}]`;
}

const sourceDir = process.argv[2];
if (!sourceDir) {
  throw new Error(
    "Beri folder PNG_2048: npx tsx scripts/build-nusa-jawa-rig.mts <folder>",
  );
}
const scale = RIG_SIZE / SOURCE_SIZE;
mkdirSync(OUTPUT_DIR, { recursive: true });
const boxes = await Promise.all(
  LAYERS.map(([sourceName, id]) => buildPart(sourceDir, sourceName, id)),
);
process.stdout.write(
  `Kotak potongan (piksel rakitan, skala ${scale}):\n${boxes.join("\n")}\n`,
);
