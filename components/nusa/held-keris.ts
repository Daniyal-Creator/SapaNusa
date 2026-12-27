import type {
  PartImages,
  PuppetOverlayDrawer,
} from "@/components/nusa/nusa-puppet-renderer";
import { getHeldKerisPlacement } from "@/lib/nusa-keris-slash";
import { getRigPartSrc, type NusaJoint, type NusaRig } from "@/lib/nusa-rig";
import { multiply } from "@/lib/nusa-skeleton";
import { drawKerisShape, KERIS_GRIP, KERIS_VIEWBOX } from "./keris-art";

const DEGREES_TO_RADIANS = Math.PI / 180;
const SLASHING_ARM_JOINTS: ReadonlySet<NusaJoint> = new Set([
  "upper-arm-right",
  "forearm-right",
]);

/**
 * Menggambar keris di kepalan tangan kanan gambar, lalu lengan itu di atasnya supaya keris tampak
 * benar-benar digenggam, bukan menempel.
 */
export function createHeldKerisDrawer(
  rig: NusaRig,
  images: PartImages,
  sinceSlashMs: number,
): PuppetOverlayDrawer {
  return (context, stage, joints) => {
    const forearmMatrix = joints["forearm-right"];
    const placement = getHeldKerisPlacement(rig, forearmMatrix, sinceSlashMs);
    if (!placement) return;

    const scale = placement.length / KERIS_VIEWBOX.width;
    context.save();
    context.globalAlpha = placement.opacity;
    context.setTransform(...stage);
    context.translate(placement.fist.x, placement.fist.y);
    context.rotate(placement.angleDeg * DEGREES_TO_RADIANS);
    context.scale(scale, scale);
    context.translate(-KERIS_GRIP.x, -KERIS_GRIP.y);
    drawKerisShape(context);
    context.restore();

    // Lengan yang menebas digambar ulang di depan badan dan kepala, menutupi hulu keris di kepalannya.
    for (const part of rig.parts) {
      if (!SLASHING_ARM_JOINTS.has(part.joint)) continue;
      const image = images.get(getRigPartSrc(rig, part.id));
      if (!image) continue;
      const { x, y, width, height } = part.box;
      context.setTransform(...multiply(stage, joints[part.joint]));
      context.drawImage(image, x, y, width, height);
    }
  };
}
