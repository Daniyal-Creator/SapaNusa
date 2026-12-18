// Mengubah lapisan PNG banner juara (2048x768) menjadi WebP yang lebih kecil untuk demo Adu Kosakata.
// Lapisan tulisan bawaan ("ANDA JUARA") sengaja dilewati karena teksnya ditulis di kode.
// Jalankan: npx tsx scripts/build-victory-banners.mts <folder-juara-1> <folder-juara-2>
//   <folder-juara-1>: isi Banner_Anda_Juara_1_Part_Terpisah.zip
//   <folder-juara-2>: folder 02_Banner dari Paket_Aset_Nusa_Juara_2.zip
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { VICTORY_BANNER_SIZE } from "@/lib/game/victory-banner";

const OUTPUT_DIR = "public/demo-duel";
const WEBP_QUALITY = 82;

type LayerSource = { source: string; output: string };

const FIRST_PLACE_LAYERS: readonly LayerSource[] = [
  { source: "PNG_2048x768/01_Latar_Banner.png", output: "ribbon" },
  { source: "PNG_2048x768/02_Garis_Emas.png", output: "trim" },
  { source: "Kilau_Per_Bintang/03a_Kilau_Kiri_Atas.png", output: "sparkle-1" },
  { source: "Kilau_Per_Bintang/03b_Kilau_Kiri_Bawah.png", output: "sparkle-2" },
  { source: "Kilau_Per_Bintang/03c_Kilau_Kanan_Atas.png", output: "sparkle-3" },
  {
    source: "Kilau_Per_Bintang/03d_Kilau_Kanan_Bawah.png",
    output: "sparkle-4",
  },
  { source: "PNG_2048x768/04_Nusa_Angkat_Piala.png", output: "nusa" },
  { source: "PNG_2048x768/06_Lencana_Kosong.png", output: "badge" },
  { source: "PNG_2048x768/07_Angka_1.png", output: "number" },
];

const SECOND_PLACE_LAYERS: readonly LayerSource[] = [
  { source: "01_pita_biru_perak.png", output: "ribbon" },
  { source: "06_kilau.png", output: "sparkle-1" },
  { source: "02_nusa_posisi_banner.png", output: "nusa" },
  { source: "04_plakat_perak.png", output: "badge" },
  { source: "05_angka_2.png", output: "number" },
];

async function convertLayer(
  sourceDir: string,
  outputDir: string,
  layer: LayerSource,
) {
  const outputPath = join(outputDir, `${layer.output}.webp`);
  await sharp(join(sourceDir, layer.source))
    .resize(VICTORY_BANNER_SIZE.width, VICTORY_BANNER_SIZE.height)
    .webp({ quality: WEBP_QUALITY, alphaQuality: WEBP_QUALITY })
    .toFile(outputPath);
  return outputPath;
}

async function convertBanner(
  sourceDir: string,
  folderName: string,
  layers: readonly LayerSource[],
) {
  const outputDir = join(OUTPUT_DIR, folderName);
  mkdirSync(outputDir, { recursive: true });
  for (const layer of layers) {
    process.stdout.write(
      `${await convertLayer(sourceDir, outputDir, layer)}\n`,
    );
  }
}

const [firstPlaceDir, secondPlaceDir] = process.argv.slice(2);
if (!firstPlaceDir || !secondPlaceDir) {
  throw new Error(
    "Pakai: npx tsx scripts/build-victory-banners.mts <folder-juara-1> <folder-juara-2>",
  );
}
await convertBanner(firstPlaceDir, "juara-1", FIRST_PLACE_LAYERS);
await convertBanner(secondPlaceDir, "juara-2", SECOND_PLACE_LAYERS);
