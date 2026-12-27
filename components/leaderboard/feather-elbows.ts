import type { PartImages } from "@/components/nusa/nusa-puppet-renderer";
import { getElbowFeatherLine, type FeatherLine } from "@/lib/elbow-feather";
import { getRigPartSrc, type NusaRig, type NusaSide } from "@/lib/nusa-rig";

const ARM_SIDES: readonly NusaSide[] = ["left", "right"];

export type FeatheredRigImages = {
  /** Gambar rig dengan ujung siku lengan atas yang memudar. */
  images: PartImages;
  /** Sisa ujung siku per id potongan, ditempel hanya di atas lengan bawah agar sambungan tetap padat. */
  seamPatches: PartImages;
};

/**
 * Ujung siku lengan atas terpotong lurus. Ujung itu dibagi dua: bagian yang memudar dipakai sebagai
 * potongan biasa, sisanya menjadi tambalan yang hanya menempel di atas lengan bawah. Hasilnya, siku
 * menyambung padat tanpa sudut potongan yang menonjol keluar saat lengan menekuk tinggi.
 */
export async function featherElbows(
  rig: NusaRig,
  images: PartImages,
): Promise<FeatheredRigImages> {
  const featheredImages = new Map(images);
  const seamPatches = new Map<string, HTMLImageElement>();
  await Promise.all(
    ARM_SIDES.map(async (side) => {
      const partId = `upper-arm-${side}`;
      const src = getRigPartSrc(rig, partId);
      const image = images.get(src);
      const line = image && getElbowFeatherLine(rig, side, image.naturalWidth);
      if (!image || !line) return;
      const [faded, patch] = await Promise.all([
        maskAlongLine(image, line, "fade-out"),
        maskAlongLine(image, line, "fade-in"),
      ]);
      featheredImages.set(src, faded);
      seamPatches.set(partId, patch);
    }),
  );
  return { images: featheredImages, seamPatches };
}

async function maskAlongLine(
  image: HTMLImageElement,
  line: FeatherLine,
  direction: "fade-out" | "fade-in",
): Promise<HTMLImageElement> {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return image;

  context.drawImage(image, 0, 0);
  const mask = context.createLinearGradient(
    line.start.x,
    line.start.y,
    line.end.x,
    line.end.y,
  );
  const [from, to] =
    direction === "fade-out"
      ? ["black", "transparent"]
      : ["transparent", "black"];
  mask.addColorStop(0, from);
  mask.addColorStop(1, to);
  context.globalCompositeOperation = "destination-in";
  context.fillStyle = mask;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve),
  );
  if (!blob) return image;
  const masked = new Image();
  masked.src = URL.createObjectURL(blob);
  await masked.decode();
  return masked;
}
