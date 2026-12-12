import { describe, expect, it } from "vitest";
import { NUSA_JOINTS, RIG_JOINTS, type NusaJoint } from "@/lib/nusa-rig";
import {
  applyAffine,
  buildJointMatrices,
  STILL_JOINT,
  type JointMotion,
} from "@/lib/nusa-skeleton";

function stillJoints(): Record<NusaJoint, JointMotion> {
  return Object.fromEntries(
    NUSA_JOINTS.map((joint) => [joint, { ...STILL_JOINT }]),
  ) as Record<NusaJoint, JointMotion>;
}

describe("buildJointMatrices", () => {
  it("tidak menggeser apa pun saat semua sendi diam", () => {
    const matrices = buildJointMatrices(stillJoints());
    expect(applyAffine(matrices.head, 100, 200)).toEqual({ x: 100, y: 200 });
  });

  it("memutar part di sekitar titik sendinya", () => {
    const joints = stillJoints();
    joints["upper-arm-left"].rotation = 90;
    const { pivot } = RIG_JOINTS["upper-arm-left"];
    const matrix = buildJointMatrices(joints)["upper-arm-left"];
    const pivotAfter = applyAffine(matrix, pivot.x, pivot.y);
    expect(pivotAfter.x).toBeCloseTo(pivot.x);
    expect(pivotAfter.y).toBeCloseTo(pivot.y);
    // Titik 10 px di bawah bahu berputar searah jarum jam ke kiri bahu.
    const below = applyAffine(matrix, pivot.x, pivot.y + 10);
    expect(below.x).toBeCloseTo(pivot.x - 10);
    expect(below.y).toBeCloseTo(pivot.y);
  });

  it("membawa gerak induk ke anak-anaknya", () => {
    const joints = stillJoints();
    joints.body.offsetY = -40;
    const matrices = buildJointMatrices(joints);
    expect(applyAffine(matrices["forearm-right"], 0, 0).y).toBeCloseTo(-40);
    expect(applyAffine(matrices.head, 0, 0).y).toBeCloseTo(-40);
  });
});
