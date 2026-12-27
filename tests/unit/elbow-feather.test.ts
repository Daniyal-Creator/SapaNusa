import { describe, expect, it } from "vitest";
import { getElbowFeatherLine } from "@/lib/elbow-feather";
import { JAWA_RIG } from "@/lib/nusa-rig";

describe("getElbowFeatherLine", () => {
  it("memudarkan lengan atas tepat di sekitar siku, searah bahu ke siku", () => {
    const upperArm = JAWA_RIG.parts.find(({ id }) => id === "upper-arm-left")!;
    const imageWidth = upperArm.box.width * 2;
    const line = getElbowFeatherLine(JAWA_RIG, "left", imageWidth)!;
    const elbow = JAWA_RIG.pivots["forearm-left"];
    const elbowInImage = {
      x: (elbow.x - upperArm.box.x) * 2,
      y: (elbow.y - upperArm.box.y) * 2,
    };
    const midpoint = {
      x: (line.start.x + line.end.x) / 2,
      y: (line.start.y + line.end.y) / 2,
    };
    expect(midpoint.x).toBeCloseTo(elbowInImage.x, 0);
    expect(midpoint.y).toBeCloseTo(elbowInImage.y, 0);
    // Lengan kiri menjulur ke kiri bawah, jadi ujung pudar lebih ke kiri dari awalnya.
    expect(line.end.x).toBeLessThan(line.start.x);
  });
});
