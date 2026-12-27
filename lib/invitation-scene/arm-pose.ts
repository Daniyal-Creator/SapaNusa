import type { RigPoint } from "@/lib/nusa-rig";

export type ArmPose = { shoulder: RigPoint; elbow: RigPoint; hand: RigPoint };

// Panjang satu ruas lengan dalam piksel rakitan; bahu ke siku sama dengan siku ke telapak.
const SEGMENT_LENGTH = 108;
// Lengan hampir lurus tetap sedikit melengkung. Tanpa ini siku melompat sesaat sebelum lurus.
const STRAIGHTENING_SOFTNESS = 2500;

/**
 * Letak siku supaya telapak menyentuh `hand`. `bend` 1 menekuk siku ke kanan arah lengan, −1 ke
 * kirinya, dan nilai di antaranya membuat siku berpindah sisi dengan halus. Lengan yang kurang
 * panjang memanjang sedikit, jadi telapak tidak pernah lepas dari benda yang dipegang.
 */
export function poseArm(
  shoulder: RigPoint,
  hand: RigPoint,
  bend: number,
): ArmPose {
  const deltaX = hand.x - shoulder.x;
  const deltaY = hand.y - shoulder.y;
  const reach = Math.max(Math.hypot(deltaX, deltaY), 1);
  const slack = getElbowOffset(reach);
  return {
    shoulder,
    hand,
    elbow: {
      x: shoulder.x + deltaX / 2 - (deltaY / reach) * slack * bend,
      y: shoulder.y + deltaY / 2 + (deltaX / reach) * slack * bend,
    },
  };
}

/** Jarak siku dari garis lurus bahu ke telapak. */
function getElbowOffset(reach: number): number {
  const squared = SEGMENT_LENGTH ** 2 - (reach / 2) ** 2;
  return Math.sqrt((squared + Math.hypot(squared, STRAIGHTENING_SOFTNESS)) / 2);
}
