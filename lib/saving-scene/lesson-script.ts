import type { RigPoint } from "@/lib/nusa-rig";
import {
  type BodyPosture,
  type HandTargets,
  mixPoints,
  RESTING_BODY,
  type SceneScript,
} from "./scene-script";

// Nusa memasukkan buku dari tumpukan ke peti kayu di sampingnya.

export type LessonPosture = BodyPosture & {
  bookX: number;
  bookY: number;
  bookTurn: number;
  /** 0 rebah dengan punggung buku terlihat, 90 tegak dengan sampul menghadap pengguna. */
  bookTilt: number;
  /** 1 berarti telapak memegang sisi buku, 0 berarti di titik bebasnya. */
  leftGrip: number;
  rightGrip: number;
  leftFreeX: number;
  leftFreeY: number;
  rightFreeX: number;
  rightFreeY: number;
  /** Buku pengganti yang turun ke tumpukan sebelum siklus berulang. */
  refill: number;
  chestBump: number;
  sparkle: number;
};

export const BOOK_SIZE = { width: 164, height: 176, thickness: 46 };
export const STACK_TOP = { x: 252, y: 756 };
export const STACK_TILT = 14;
export const CHEST_CENTER_X = 730;

const HELD = { x: 512, y: 668, tilt: 72 };
const LEFT_REST = { x: 318, y: 690 };
const RIGHT_REST = { x: 694, y: 690 };

const GRIP_REACH = BOOK_SIZE.width / 2 + 4;
const DEGREES_TO_RADIANS = Math.PI / 180;

function getBookGrip(posture: LessonPosture, direction: -1 | 1): RigPoint {
  const angle = posture.bookTurn * DEGREES_TO_RADIANS;
  return {
    x: posture.bookX + direction * GRIP_REACH * Math.cos(angle),
    y: posture.bookY + direction * GRIP_REACH * Math.sin(angle) + 8,
  };
}

function getHands(posture: LessonPosture): HandTargets {
  return {
    left: mixPoints(
      { x: posture.leftFreeX, y: posture.leftFreeY },
      getBookGrip(posture, -1),
      posture.leftGrip,
    ),
    right: mixPoints(
      { x: posture.rightFreeX, y: posture.rightFreeY },
      getBookGrip(posture, 1),
      posture.rightGrip,
    ),
  };
}

export const LESSON_SCRIPT: SceneScript<LessonPosture> = {
  isSeated: false,
  getHands,
  rest: {
    ...RESTING_BODY,
    bookX: STACK_TOP.x,
    bookY: STACK_TOP.y,
    bookTurn: 0,
    bookTilt: STACK_TILT,
    leftGrip: 0,
    rightGrip: 0,
    leftFreeX: LEFT_REST.x,
    leftFreeY: LEFT_REST.y,
    rightFreeX: RIGHT_REST.x,
    rightFreeY: RIGHT_REST.y,
    refill: 0,
    chestBump: 0,
    sparkle: 0,
  },
  clips: {
    saving: {
      tracks: {
        // Melihat tumpukan, mengambil buku dengan dua tangan, lalu mengikutinya masuk ke peti.
        gazeX: [
          [220, -0.9],
          [700, -0.8],
          [1050, 0],
          [1450, 0.8],
          [2050, 0.8],
          [2300, 0],
        ],
        gazeY: [
          [220, 0.8],
          [1050, 0.7],
          [1950, 0.9],
          [2300, 0],
        ],
        headTurn: [
          [300, -5],
          [700, -6],
          [1050, 0],
          [1500, 5],
          [1950, 6],
          [2350, -2, "overshoot"],
          [3000, 0],
        ],
        headDrop: [
          [300, 6],
          [700, 10],
          [1050, 0],
          [1800, 10],
          [2200, -4],
          [2900, 0],
        ],
        bodyTurn: [
          [180, 0],
          [580, -6],
          [740, -6],
          [1080, 0],
          [1480, 5],
          [1880, 5.5],
          [2300, 0],
        ],
        bodyLift: [
          [740, 0],
          [860, 6],
          [1050, -8],
          [1250, 0],
          [2050, 0],
          [2200, -14],
          [2360, 0],
          [2500, -8],
          [2640, 0],
        ],
        leftGrip: [
          [160, 0],
          [560, 1],
          [1800, 1],
          [2000, 0],
        ],
        rightGrip: [
          [160, 0],
          [600, 1],
          [1800, 1],
          [2000, 0],
        ],
        leftFreeX: [
          [1800, 640],
          [2300, LEFT_REST.x],
        ],
        leftFreeY: [
          [1800, 660],
          [2300, 640],
          [2900, LEFT_REST.y],
        ],
        rightFreeX: [
          [1800, 800],
          [2300, 720],
          [2900, RIGHT_REST.x],
        ],
        rightFreeY: [
          [1800, 660],
          [2300, 640],
          [2900, RIGHT_REST.y],
        ],
        bookX: [
          [700, STACK_TOP.x],
          [1080, HELD.x],
          [1180, HELD.x],
          [1550, CHEST_CENTER_X],
        ],
        bookY: [
          [700, STACK_TOP.y],
          [1080, HELD.y],
          [1180, HELD.y],
          [1500, 636],
          [1820, 724],
          [1980, 900],
        ],
        bookTurn: [
          [700, 0],
          [900, -6],
          [1120, 0],
          [1400, 5],
          [1650, 0],
        ],
        bookTilt: [
          [700, STACK_TILT],
          [1080, HELD.tilt],
        ],
        chestBump: [
          [1960, 0],
          [2040, 1],
          [2240, 0],
        ],
        sparkle: [
          [1980, 0],
          [2700, 1],
        ],
        tailWag: [
          [2000, 0],
          [2200, 1],
          [2700, 1],
          [3000, 0],
        ],
        refill: [
          [2350, 0],
          [2850, 1],
        ],
      },
      faces: [
        { atMs: 0, face: null, mouth: "smile" },
        { atMs: 2060, face: "happy", mouth: "grin" },
        { atMs: 2820, face: null, mouth: "smile" },
      ],
    },
    error: {
      tracks: {
        leftGrip: [[1, 1]],
        rightGrip: [[1, 1]],
        // Buku membentur bibir peti tiga kali, lalu ditarik kembali ke pelukan.
        bookX: [
          [1, CHEST_CENTER_X],
          [1750, CHEST_CENTER_X],
          [2250, HELD.x],
        ],
        bookY: [
          [1, 636],
          [450, 640],
          [680, 712],
          [860, 672],
          [1020, 714],
          [1200, 676],
          [1360, 716],
          [1650, 700],
          [1850, 640],
          [2250, HELD.y, "overshoot"],
        ],
        bookTurn: [
          [450, 0],
          [680, 9],
          [860, -4],
          [1020, -10],
          [1200, 4],
          [1360, 8],
          [1850, 0],
        ],
        bookTilt: [[1, HELD.tilt]],
        chestBump: [
          [640, 0],
          [690, 1],
          [860, 0],
          [980, 0],
          [1030, 1],
          [1200, 0],
          [1320, 0],
          [1370, 1],
          [1560, 0],
        ],
        bodyTurn: [
          [1, 5],
          [680, 6.5],
          [860, 4],
          [1020, 6.5],
          [1200, 4],
          [1360, 6.5],
          [1750, 5],
          [2250, 0, "overshoot"],
        ],
        gazeX: [
          [1, 0.8],
          [1750, 0.8],
          [2150, 0],
        ],
        gazeY: [
          [1, 0.8],
          [1750, 0.8],
          [2150, 0],
        ],
        headTurn: [
          [1, 5],
          [1750, 6],
          [2450, -9, "overshoot"],
        ],
        headDrop: [
          [1, 6],
          [680, 12],
          [860, 6],
          [1020, 12],
          [1200, 6],
          [1360, 12],
          [2250, 0],
        ],
        browTilt: [
          [500, 0],
          [700, -10],
          [1700, -10],
          [2100, 6],
        ],
        question: [
          [2350, 0],
          [2650, 1, "overshoot"],
        ],
      },
      faces: [
        { atMs: 0, face: null, mouth: "smile" },
        { atMs: 680, face: null, mouth: "o" },
        { atMs: 2150, face: "confused", mouth: "smile" },
      ],
    },
  },
};
