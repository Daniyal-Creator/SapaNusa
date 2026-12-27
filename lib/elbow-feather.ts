import type { NusaRig, NusaSide, RigPoint } from "@/lib/nusa-rig";

/** Garis pudar di potongan lengan atas, dalam piksel gambar: buram penuh di start, tembus pandang di end. */
export type FeatherLine = { start: RigPoint; end: RigPoint };

// Jarak sepanjang lengan (piksel rakitan) dari titik siku. Ujung pudar berhenti tepat setelah siku agar
// tidak meninggalkan bayangan buram di luar lengan bawah; sisanya ditutup tambalan.
const FEATHER_BEFORE_ELBOW = 3;
const FEATHER_AFTER_ELBOW = 3;

/**
 * Ujung potongan lengan atas di siku terpotong lurus, sehingga tampak seperti kepingan terpisah
 * saat siku menekuk. Ujung itu dipotong lembut di siku agar sudut potongannya tidak menonjol keluar.
 */
export function getElbowFeatherLine(
  rig: NusaRig,
  side: NusaSide,
  imageWidth: number,
): FeatherLine | null {
  const upperArm = rig.parts.find(({ id }) => id === `upper-arm-${side}`);
  if (!upperArm) return null;
  const shoulder = rig.pivots[`upper-arm-${side}`];
  const elbow = rig.pivots[`forearm-${side}`];
  const length = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y);
  const direction = {
    x: (elbow.x - shoulder.x) / length,
    y: (elbow.y - shoulder.y) / length,
  };
  const { x, y, width } = upperArm.box;
  const toImage = imageWidth / width;
  const toImagePoint = (distance: number): RigPoint => ({
    x: (elbow.x + direction.x * distance - x) * toImage,
    y: (elbow.y + direction.y * distance - y) * toImage,
  });
  return {
    start: toImagePoint(-FEATHER_BEFORE_ELBOW),
    end: toImagePoint(FEATHER_AFTER_ELBOW),
  };
}
