import type { ArmPose } from "@/lib/invitation-scene/arm-pose";
import type { HandArt, SleeveColors } from "@/lib/invitation-scene/mascot";
import type { RigPoint } from "@/lib/nusa-rig";

const JAWA_SLEEVE: SleeveColors = { fill: "#3f2a23", light: "#4d362d" };
const OUTLINE_COLOR = "#2d1812";
const OUTLINE_TRANSPARENT = "rgb(45 24 18 / 0)";
const SLEEVE_TRANSPARENT = "rgb(63 42 35 / 0)";
const OUTLINE_WIDTH = 86;
const FILL_WIDTH = 73;
const LIGHT_WIDTH = 26;
const LIGHT_OFFSET = { x: -8, y: -8 };
// Siku ditarik keluar sedikit supaya lengkung lengannya melewati letak siku.
const ELBOW_PULL = 1.35;
// Ujung lengan baju masuk ke bawah manset sejauh ini.
const CUFF_OVERLAP = 8;
// Di depan badan, pangkal lengan memudar supaya menyatu dengan bahu baju. Angkanya pecahan jarak
// dari bahu ke pergelangan; warna kain muncul lebih dulu daripada garis tepinya.
type ShoulderFade = { from: number; to: number };
const FILL_FADE: ShoulderFade = { from: 0.04, to: 0.24 };
const OUTLINE_FADE: ShoulderFade = { from: 0.08, to: 0.38 };

type SleevePath = { shoulder: RigPoint; control: RigPoint; wrist: RigPoint };

function getSleevePath(
  { shoulder, elbow, hand }: ArmPose,
  art: HandArt,
): SleevePath {
  const angle = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
  const cuffDistance =
    Math.hypot(art.palm.x - art.wrist.x, art.palm.y - art.wrist.y) -
    CUFF_OVERLAP;
  const wrist = {
    x: hand.x - Math.cos(angle) * cuffDistance,
    y: hand.y - Math.sin(angle) * cuffDistance,
  };
  const middle = {
    x: (shoulder.x + wrist.x) / 2,
    y: (shoulder.y + wrist.y) / 2,
  };
  return {
    shoulder,
    wrist,
    control: {
      x: middle.x + (elbow.x - middle.x) * ELBOW_PULL,
      y: middle.y + (elbow.y - middle.y) * ELBOW_PULL,
    },
  };
}

type SleeveOptions = {
  /** Lengan menjulur di depan badan, jadi bahunya dilebur ke baju. */
  isInFront?: boolean;
  /** Warna kain busana lain; bawaannya beskap Jawa. */
  colors?: SleeveColors;
};

/** Lengan baju sebagai satu bentuk lentur dari bahu ke pergelangan, tanpa sambungan di siku. */
export function paintSleeve(
  context: CanvasRenderingContext2D,
  arm: ArmPose,
  art: HandArt,
  { isInFront = false, colors = JAWA_SLEEVE }: SleeveOptions = {},
) {
  const path = getSleevePath(arm, art);
  const colorOf = (color: string, transparent: string, fade = OUTLINE_FADE) =>
    isInFront
      ? createShoulderFade(context, path, color, transparent, fade)
      : color;

  context.save();
  context.lineCap = "round";
  strokeSleeve(
    context,
    path,
    OUTLINE_WIDTH,
    colorOf(OUTLINE_COLOR, OUTLINE_TRANSPARENT),
  );
  strokeSleeve(
    context,
    path,
    FILL_WIDTH,
    colorOf(colors.fill, SLEEVE_TRANSPARENT, FILL_FADE),
  );
  context.translate(LIGHT_OFFSET.x, LIGHT_OFFSET.y);
  strokeSleeve(
    context,
    path,
    LIGHT_WIDTH,
    colorOf(colors.light, SLEEVE_TRANSPARENT),
  );
  context.restore();
}

function createShoulderFade(
  context: CanvasRenderingContext2D,
  { shoulder, wrist }: SleevePath,
  color: string,
  transparent: string,
  fade: ShoulderFade,
) {
  const gradient = context.createLinearGradient(
    shoulder.x,
    shoulder.y,
    wrist.x,
    wrist.y,
  );
  gradient.addColorStop(fade.from, transparent);
  gradient.addColorStop(fade.to, color);
  return gradient;
}

function strokeSleeve(
  context: CanvasRenderingContext2D,
  { shoulder, control, wrist }: SleevePath,
  width: number,
  style: string | CanvasGradient,
) {
  context.beginPath();
  context.moveTo(shoulder.x, shoulder.y);
  context.quadraticCurveTo(control.x, control.y, wrist.x, wrist.y);
  context.lineWidth = width;
  context.strokeStyle = style;
  context.stroke();
}

/** Telapak beserta mansetnya, diputar mengikuti arah lengan bawah. */
export function paintHand(
  context: CanvasRenderingContext2D,
  { elbow, hand }: ArmPose,
  { box, wrist, palm }: HandArt,
  image: HTMLImageElement,
) {
  const armAngle = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);
  const artAngle = Math.atan2(palm.y - wrist.y, palm.x - wrist.x);
  context.save();
  context.translate(hand.x, hand.y);
  context.rotate(armAngle - artAngle);
  context.drawImage(
    image,
    box.x - palm.x,
    box.y - palm.y,
    box.width,
    box.height,
  );
  context.restore();
}
