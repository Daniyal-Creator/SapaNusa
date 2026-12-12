import { describe, expect, it } from "vitest";
import { getHopFacing } from "@/components/learn/path-geometry";

describe("getHopFacing", () => {
  it("faces left only when the next step is further left", () => {
    expect(getHopFacing(54, -54)).toBe("left");
    expect(getHopFacing(-54, 48)).toBe("right");
  });

  it("keeps facing right for a straight vertical hop", () => {
    expect(getHopFacing(0, 0)).toBe("right");
  });
});
