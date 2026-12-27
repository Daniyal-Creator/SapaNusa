import { describe, expect, it } from "vitest";
import { findDuelMascotArt } from "@/lib/duel-share-art";
import {
  getArmOverlayRig,
  getDuelSceneMascotPlan,
  getDuelSharePuppetFrame,
  getExpandedStage,
} from "@/lib/duel-share-poses";
import { JAWA_RIG, NUSA_JOINTS } from "@/lib/nusa-rig";

describe("duel share mascot art", () => {
  it("uses the illustrator's poses for Jawa and Sunda", () => {
    expect(findDuelMascotArt("jawa", "win")?.src).toBe(
      "/nusa/duel-share/jawa-win.webp",
    );
    expect(findDuelMascotArt("sunda", "draw")?.anchors).toHaveProperty(
      "opponent",
    );
  });

  it("has no art yet for other outfits", () => {
    expect(findDuelMascotArt("bali", "lose")).toBeNull();
  });
});

describe("duel share rig poses", () => {
  it("shows only the player's mascot on a win or a loss", () => {
    expect(getDuelSceneMascotPlan("win")).toEqual([
      expect.objectContaining({ role: "player", pose: "victory" }),
    ]);
    expect(getDuelSceneMascotPlan("lose")).toEqual([
      expect.objectContaining({ role: "player", pose: "knocked-down" }),
    ]);
  });

  it("hugs on a draw and redraws the right mascot's arm on top", () => {
    const layers = getDuelSceneMascotPlan("draw");
    expect(layers.map(({ pose }) => pose)).toEqual([
      "hug-right",
      "hug-left",
      "hug-right",
    ]);
    expect(layers.at(-1)).toMatchObject({
      role: "opponent",
      armOverlay: true,
    });
  });

  it("gives every joint a motion", () => {
    const frame = getDuelSharePuppetFrame("victory");
    expect(Object.keys(frame.joints).sort()).toEqual([...NUSA_JOINTS].sort());
    expect(frame.joints.body.rotation).toBe(0);
    expect(getDuelSharePuppetFrame("knocked-down").joints.body.rotation).toBe(
      90,
    );
  });

  it("keeps only the hugging arm in the overlay rig", () => {
    const partIds = getArmOverlayRig(JAWA_RIG, "hug-right").parts.map(
      ({ id }) => id,
    );
    expect(partIds.sort()).toEqual(["forearm-left", "upper-arm-left"]);
  });

  it("widens the stage around the rig without moving its centre", () => {
    const stage = getExpandedStage(JAWA_RIG);
    const centre = (box: { x: number; width: number }) => box.x + box.width / 2;
    expect(centre(stage)).toBe(centre(JAWA_RIG.stage));
    expect(stage.width).toBeGreaterThan(JAWA_RIG.stage.width);
  });
});
