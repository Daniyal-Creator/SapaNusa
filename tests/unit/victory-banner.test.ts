import { describe, expect, it } from "vitest";
import {
  getPlayerPlacement,
  getPodiumEntries,
  getVictoryBannerLayers,
} from "@/lib/game/victory-banner";

describe("getPlayerPlacement", () => {
  it("menjadikan pemain juara 2 hanya saat kalah", () => {
    expect(getPlayerPlacement("win")).toBe(1);
    expect(getPlayerPlacement("draw")).toBe(1);
    expect(getPlayerPlacement("lose")).toBe(2);
  });
});

describe("getPodiumEntries", () => {
  it("menaikkan juara 1 lebih dulu, lalu juara 2", () => {
    expect(getPodiumEntries("win")).toEqual([
      { contestant: "player", placement: 1 },
      { contestant: "opponent", placement: 2 },
    ]);
    expect(getPodiumEntries("lose")).toEqual([
      { contestant: "opponent", placement: 1 },
      { contestant: "player", placement: 2 },
    ]);
  });

  it("menempatkan keduanya di juara 1 saat seri", () => {
    expect(
      getPodiumEntries("draw").every(({ placement }) => placement === 1),
    ).toBe(true);
  });
});

describe("getVictoryBannerLayers", () => {
  it("menumpuk lapisan dari latar sampai angka di depan", () => {
    const roles = getVictoryBannerLayers(1).map(({ role }) => role);
    expect(roles[0]).toBe("ribbon");
    expect(roles.at(-1)).toBe("number");
  });

  it("mengambil aset dari folder juara yang sesuai", () => {
    for (const placement of [1, 2] as const) {
      for (const { src } of getVictoryBannerLayers(placement)) {
        expect(src).toMatch(
          new RegExp(`^/demo-duel/juara-${placement}/[a-z0-9-]+\\.webp$`),
        );
      }
    }
  });
});
