import type { RigPoint } from "@/lib/nusa-rig";

export type ScreenRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

// Mata Nusa ada di sekitar sepertiga atas panggungnya.
const EYE_LINE = 0.3;

function clampUnit(value: number) {
  return Math.min(Math.max(value, -1), 1);
}

/**
 * Arah lirikan Nusa ke sebuah elemen, −1 sampai 1 di tiap sumbu. Jarak setengah layar sudah
 * dianggap lirikan penuh, jadi field di seberang layar membuat Nusa melirik sampai ke ujung.
 */
export function getGazeToward(
  nusa: ScreenRect,
  target: ScreenRect,
  viewport: { width: number; height: number },
): RigPoint {
  const eyeX = nusa.left + nusa.width / 2;
  const eyeY = nusa.top + nusa.height * EYE_LINE;
  const targetX = target.left + target.width / 2;
  const targetY = target.top + target.height / 2;
  return {
    x: clampUnit((targetX - eyeX) / (viewport.width / 2)),
    y: clampUnit((targetY - eyeY) / (viewport.height / 2)),
  };
}
