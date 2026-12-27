import type {
  PartImages,
  PuppetDrawing,
} from "@/components/nusa/nusa-puppet-renderer";
import type { SceneFrame } from "@/lib/invitation-scene/choreography";
import {
  HANDS,
  INVITATION_RIG,
  type ArmSide,
} from "@/lib/invitation-scene/mascot";
import { getRigPartSrc } from "@/lib/nusa-rig";
import { multiply } from "@/lib/nusa-skeleton";
import { type EnvelopeImages, paintEnvelope } from "./envelope-painter";
import { paintHand, paintSleeve } from "./sleeve-painter";

const ARM_SIDES: readonly ArmSide[] = ["left", "right"];

/**
 * Urutan dari belakang ke depan: lengan baju, badan dan kepala Nusa, amplop, lalu telapak yang
 * memegang tepinya. Saat menjangkau segel, lengan kanan digambar sekali lagi di depan badan.
 */
export function createSceneLayers(
  { arms, envelope, isRightArmInFront }: SceneFrame,
  envelopeImages: EnvelopeImages,
  nusaImages: PartImages,
): Pick<PuppetDrawing, "beforeDraw" | "afterDraw"> {
  return {
    beforeDraw(context, stage, joints) {
      context.setTransform(...multiply(stage, joints.torso));
      for (const side of ARM_SIDES) {
        paintSleeve(context, arms[side], HANDS[side]);
      }
    },
    afterDraw(context, stage, joints) {
      context.setTransform(...multiply(stage, joints.torso));
      if (envelope) paintEnvelope(context, envelope, envelopeImages);
      if (isRightArmInFront) {
        paintSleeve(context, arms.right, HANDS.right, { isInFront: true });
      }
      for (const side of ARM_SIDES) {
        const image = nusaImages.get(
          getRigPartSrc(INVITATION_RIG, HANDS[side].id),
        );
        if (image) paintHand(context, arms[side], HANDS[side], image);
      }
    },
  };
}
