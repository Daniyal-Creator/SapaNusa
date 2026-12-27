import {
  type BodyPosture,
  type HandTargets,
  mixPoints,
  RESTING_BODY,
  type SceneScript,
} from "./scene-script";

// Nusa duduk di balik meja, menggulung lembar aksara lalu mengikatnya dengan pita.

export type AksaraPosture = BodyPosture & {
  /** 0 terbentang, 1 tergulung penuh. */
  roll: number;
  rollTurn: number;
  /** 0 pita terlepas, 1 terikat. */
  ribbon: number;
  /** Pita yang jatuh ke meja saat ikatannya lepas. */
  ribbonFall: number;
  // Gulungan jadi melompat keluar sementara lembar baru masuk.
  stored: number;
  freshSheet: number;
  sparkle: number;
  leftGrip: number;
  rightGrip: number;
  leftFreeX: number;
  leftFreeY: number;
  rightFreeX: number;
  rightFreeY: number;
};

export const SHEET = { width: 392, height: 150, centerX: 512, top: 722 };
const ROLL_START_Y = SHEET.top + SHEET.height;
const ROLL_END_Y = 764;
const GRIP_REACH = SHEET.width / 2 + 6;
const DEGREES_TO_RADIANS = Math.PI / 180;

const LEFT_REST = { x: 282, y: 806 };
const RIGHT_REST = { x: 742, y: 806 };
// Siku menekuk ke luar supaya telapak mengarah ke kepala saat menggaruk.
const SCRATCH_BEND = -1.7;

/** Tinggi garis tengah gulungan, yang naik ke arah Nusa selama kertas digulung. */
export function getRollY(roll: number): number {
  return ROLL_START_Y + (ROLL_END_Y - ROLL_START_Y) * roll;
}

function getHands(posture: AksaraPosture): HandTargets {
  const angle = posture.rollTurn * DEGREES_TO_RADIANS;
  const reachX = GRIP_REACH * Math.cos(angle);
  const reachY = GRIP_REACH * Math.sin(angle);
  const y = getRollY(posture.roll);
  return {
    left: mixPoints(
      { x: posture.leftFreeX, y: posture.leftFreeY },
      { x: SHEET.centerX - reachX, y: y - reachY },
      posture.leftGrip,
    ),
    right: mixPoints(
      { x: posture.rightFreeX, y: posture.rightFreeY },
      { x: SHEET.centerX + reachX, y: y + reachY },
      posture.rightGrip,
    ),
  };
}

export const AKSARA_SCRIPT: SceneScript<AksaraPosture> = {
  isSeated: true,
  getHands,
  rest: {
    ...RESTING_BODY,
    gazeY: 0.5,
    headDrop: 4,
    roll: 0,
    rollTurn: 0,
    ribbon: 0,
    ribbonFall: 0,
    stored: 0,
    freshSheet: 0,
    sparkle: 0,
    leftGrip: 0,
    rightGrip: 0,
    leftFreeX: LEFT_REST.x,
    leftFreeY: LEFT_REST.y,
    rightFreeX: RIGHT_REST.x,
    rightFreeY: RIGHT_REST.y,
  },
  clips: {
    saving: {
      tracks: {
        gazeX: [
          [150, -0.5],
          [420, 0.5],
          [650, 0],
          [2250, 0],
          [2550, 0.6],
          [3000, 0],
        ],
        gazeY: [
          [200, 0.95],
          [2100, 0.95],
          [2250, 0.3],
          [3000, 0.5],
        ],
        headTurn: [
          [180, -4],
          [440, 4],
          [700, 0],
          [1500, -3],
          [1700, 3],
          [1950, 0],
          [2350, 5],
          [3000, 0],
        ],
        headDrop: [
          [400, 14],
          [1300, 8],
          [2050, 14],
          [2300, -4],
          [3000, 4],
        ],
        bodyLift: [
          [2150, 0],
          [2280, -10],
          [2420, 0],
        ],
        leftGrip: [
          [250, 0],
          [480, 1],
          [1680, 1],
          [1850, 0],
        ],
        rightGrip: [
          [250, 0],
          [480, 1],
          [1680, 1],
          [1850, 0],
        ],
        roll: [
          [480, 0],
          [1380, 1],
        ],
        rollTurn: [
          [1380, 0],
          [1480, 4],
          [1590, -3],
          [1680, 0],
        ],
        // Kedua tangan bertemu di tengah gulungan, lalu menarik ujung pita.
        leftFreeX: [
          [1700, 330],
          [1920, 474],
          [1990, 474],
          [2200, 408],
          [2600, LEFT_REST.x],
        ],
        leftFreeY: [
          [1700, 740],
          [1920, 760],
          [1990, 760],
          [2200, 738],
          [2600, LEFT_REST.y],
        ],
        rightFreeX: [
          [1700, 694],
          [1920, 550],
          [1990, 550],
          [2200, 616],
          [2600, RIGHT_REST.x],
        ],
        rightFreeY: [
          [1700, 740],
          [1920, 760],
          [1990, 760],
          [2200, 738],
          [2600, RIGHT_REST.y],
        ],
        ribbon: [
          [1900, 0],
          [2200, 1, "overshoot"],
        ],
        sparkle: [
          [2150, 0],
          [2800, 1],
        ],
        tailWag: [
          [2150, 0],
          [2300, 1],
          [2700, 1],
          [3000, 0],
        ],
        eyeOpenness: [
          [2660, 1],
          [2740, 0],
          [2840, 1],
        ],
        stored: [
          [2480, 0],
          [2850, 1],
        ],
        freshSheet: [
          [2600, 0],
          [2980, 1],
        ],
      },
      faces: [
        { atMs: 0, face: null, mouth: "smile" },
        { atMs: 2180, face: "happy", mouth: "grin" },
        { atMs: 2600, face: null, mouth: "grin" },
        { atMs: 2900, face: null, mouth: "smile" },
      ],
    },
    error: {
      tracks: {
        roll: [
          [1, 1],
          [760, 1],
          [1060, 0, "overshoot"],
        ],
        ribbon: [
          [200, 0],
          [520, 0.8],
          [700, 0.8],
          [800, 0],
        ],
        ribbonFall: [
          [720, 0],
          [1200, 1],
        ],
        leftFreeX: [
          [1, 474],
          [400, 474],
          [640, 400],
          [960, 250],
          [1300, 250],
          [1600, 272],
          [1720, 286],
          [1840, 270],
          [1960, 286],
          [2080, 270],
          [2200, 286],
          [2320, 272],
          [2750, LEFT_REST.x],
        ],
        leftFreeY: [
          [1, 760],
          [400, 760],
          [640, 736],
          [960, 610],
          [1300, 610],
          [1600, 448],
          [1720, 420],
          [1840, 450],
          [1960, 420],
          [2080, 450],
          [2200, 420],
          [2320, 448],
          [2750, LEFT_REST.y],
        ],
        leftBend: [
          [1150, 1],
          [1550, SCRATCH_BEND],
          [2350, SCRATCH_BEND],
          [2750, 1],
        ],
        rightFreeX: [
          [1, 550],
          [400, 550],
          [640, 624],
          [960, 770],
          [1300, 770],
          [1650, RIGHT_REST.x],
        ],
        rightFreeY: [
          [1, 760],
          [400, 760],
          [640, 736],
          [960, 610],
          [1300, 610],
          [1650, RIGHT_REST.y],
        ],
        bodyLift: [
          [740, 0],
          [900, -26],
          [1100, 0],
        ],
        browLift: [
          [740, 0],
          [880, 22],
          [1350, 18],
          [1500, 6],
        ],
        gazeY: [
          [1, 0.95],
          [1400, 0.8],
          [1650, 0],
          [2500, 0],
          [2800, 0.8],
        ],
        headTurn: [
          [1300, 0],
          [1650, -8, "overshoot"],
          [2500, -8],
          [2900, 6],
        ],
        headDrop: [
          [1, 12],
          [740, 12],
          [900, -10],
          [1300, 0],
          [2500, 0],
          [2900, 8],
        ],
        question: [
          [1850, 0],
          [2150, 1, "overshoot"],
        ],
      },
      faces: [
        { atMs: 0, face: null, mouth: "smile" },
        { atMs: 760, face: null, mouth: "o" },
        { atMs: 1420, face: "confused", mouth: "smile" },
      ],
    },
  },
};
