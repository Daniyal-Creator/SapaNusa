import {
  JOINT_PARENTS,
  NUSA_JOINTS,
  type NusaJoint,
  type RigPoint,
} from "@/lib/nusa-rig";

/** Gerak satu sendi relatif terhadap induknya: putaran (derajat) dan geser (piksel rakitan). */
export type JointMotion = {
  rotation: number;
  offsetX: number;
  offsetY: number;
};

export const STILL_JOINT: JointMotion = { rotation: 0, offsetX: 0, offsetY: 0 };

/** Matriks afin 2D dengan urutan yang sama seperti DOMMatrix dan setTransform di canvas. */
export type Affine = readonly [
  a: number,
  b: number,
  c: number,
  d: number,
  e: number,
  f: number,
];

export const IDENTITY: Affine = [1, 0, 0, 1, 0, 0];

const DEGREES_TO_RADIANS = Math.PI / 180;

export function multiply(left: Affine, right: Affine): Affine {
  const [a1, b1, c1, d1, e1, f1] = left;
  const [a2, b2, c2, d2, e2, f2] = right;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
}

export function applyAffine(
  [a, b, c, d, e, f]: Affine,
  x: number,
  y: number,
): { x: number; y: number } {
  return { x: a * x + c * y + e, y: b * x + d * y + f };
}

// Putar di sekitar titik sendi, lalu geser: sama dengan translate(pivot + geser)·rotate·translate(−pivot).
function localTransform(pivot: RigPoint, motion: JointMotion): Affine {
  const angle = motion.rotation * DEGREES_TO_RADIANS;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [
    cos,
    sin,
    -sin,
    cos,
    pivot.x + motion.offsetX - cos * pivot.x + sin * pivot.y,
    pivot.y + motion.offsetY - sin * pivot.x - cos * pivot.y,
  ];
}

/** Transformasi dunia tiap sendi: gerak induk ikut terbawa ke anak-anaknya. */
export function buildJointMatrices(
  pivots: Record<NusaJoint, RigPoint>,
  motions: Record<NusaJoint, JointMotion>,
): Record<NusaJoint, Affine> {
  const matrices = {} as Record<NusaJoint, Affine>;
  for (const joint of NUSA_JOINTS) {
    const parent = JOINT_PARENTS[joint];
    const parentMatrix = parent ? matrices[parent] : IDENTITY;
    matrices[joint] = multiply(
      parentMatrix,
      localTransform(pivots[joint], motions[joint]),
    );
  }
  return matrices;
}
