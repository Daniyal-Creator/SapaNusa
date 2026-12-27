import { paintHand, paintSleeve } from "@/components/invitation/sleeve-painter";
import type {
  NusaPuppetRenderer,
  PartImages,
} from "@/components/nusa/nusa-puppet-renderer";
import type { ArmPose } from "@/lib/invitation-scene/arm-pose";
import type { ArmSide } from "@/lib/invitation-scene/mascot";
import type { LanguageCode } from "@/lib/languages";
import { getRigPartSrc } from "@/lib/nusa-rig";
import { AKSARA_SCRIPT } from "@/lib/saving-scene/aksara-script";
import { LESSON_SCRIPT } from "@/lib/saving-scene/lesson-script";
import { getSavingMascot, getSceneRig } from "@/lib/saving-scene/mascot";
import { createScenePlayer } from "@/lib/saving-scene/scene-player";
import type {
  BodyPosture,
  SavingActivity,
  SavingClip,
  SceneScript,
} from "@/lib/saving-scene/scene-script";
import { AKSARA_PROPS } from "./aksara-props";
import { LESSON_PROPS } from "./lesson-props";
import { paintQuestionMark } from "./prop-painting";
import type { PropImages, SceneProps } from "./scene-props";

export type SceneArt = { nusa: PartImages; props: PropImages };

/** Adegan yang sedang diputar untuk satu Nusa. */
export type SavingScene = {
  play: (clip: SavingClip, nowMs: number) => void;
  render: (renderer: NusaPuppetRenderer, nowMs: number) => void;
};

type SceneFactory = {
  listPropNames: (languageCode: LanguageCode) => readonly string[];
  create: (languageCode: LanguageCode, art: SceneArt) => SavingScene;
};

const ARM_SIDES: readonly ArmSide[] = ["left", "right"];
// Lengan mulai tampil di depan badan begitu telapaknya sejauh ini ke arah dalam dari bahu.
const FRONT_ARM_START = -90;
const FRONT_ARM_RANGE = 70;
const RAISED_HAND_Y = 520;
const GROUND_SHADOW = { x: 512, y: 986, radiusX: 330, radiusY: 22 };
const GROUND_SHADOW_COLOR = "rgb(75 32 2 / 0.13)";

export const SAVING_SCENES: Record<SavingActivity, SceneFactory> = {
  lesson: createFactory(LESSON_SCRIPT, LESSON_PROPS),
  aksara: createFactory(AKSARA_SCRIPT, AKSARA_PROPS),
};

function createFactory<Posture extends BodyPosture>(
  script: SceneScript<Posture>,
  props: SceneProps<Posture>,
): SceneFactory {
  return {
    listPropNames: props.imageNames,
    create: (languageCode, art) =>
      createScene(script, props, languageCode, art),
  };
}

/**
 * Urutan dari belakang ke depan: bayangan dan lengan baju, badan Nusa, benda di lantai atau meja,
 * lengan yang menyilang badan, benda yang dipegang, lalu telapak.
 */
function createScene<Posture extends BodyPosture>(
  script: SceneScript<Posture>,
  props: SceneProps<Posture>,
  languageCode: LanguageCode,
  art: SceneArt,
): SavingScene {
  const mascot = getSavingMascot(languageCode);
  const rig = getSceneRig(mascot, script.isSeated);
  const player = createScenePlayer(script, rig);

  return {
    play: player.play,
    render(renderer, nowMs) {
      const { posture, puppet, arms } = player.readFrame(nowMs);
      renderer.render({
        rig,
        images: art.nusa,
        frame: puppet,
        beforeDraw(context, stage) {
          context.setTransform(...stage);
          paintGroundShadow(context);
          for (const side of ARM_SIDES) {
            paintSleeve(context, arms[side], mascot.hands[side], {
              colors: mascot.sleeve,
            });
          }
        },
        afterDraw(context, stage) {
          context.setTransform(...stage);
          props.paintBehindArms(context, posture, art.props, nowMs);
          for (const side of ARM_SIDES) {
            context.save();
            context.globalAlpha = props.isArmAlwaysInFront
              ? 1
              : getFrontOpacity(arms[side], side);
            paintSleeve(context, arms[side], mascot.hands[side], {
              colors: mascot.sleeve,
              isInFront: true,
            });
            context.restore();
          }
          props.paintInHands(context, posture, art.props, nowMs);
          for (const side of ARM_SIDES) {
            const image = art.nusa.get(
              getRigPartSrc(rig, mascot.hands[side].id),
            );
            if (image)
              paintHand(context, arms[side], mascot.hands[side], image);
          }
          paintQuestionMark(context, posture.question, nowMs);
        },
      });
    },
  };
}

function getFrontOpacity({ shoulder, hand }: ArmPose, side: ArmSide): number {
  if (hand.y < RAISED_HAND_Y) return 1;
  const inward = side === "left" ? hand.x - shoulder.x : shoulder.x - hand.x;
  const progress = (inward - FRONT_ARM_START) / FRONT_ARM_RANGE;
  return Math.min(Math.max(progress, 0), 1);
}

function paintGroundShadow(context: CanvasRenderingContext2D) {
  const { x, y, radiusX, radiusY } = GROUND_SHADOW;
  context.fillStyle = GROUND_SHADOW_COLOR;
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fill();
}
