import { describe, expect, it } from "vitest";
import {
  getBotOutfit,
  pickLobbyReaction,
  pickPlayerOutfit,
  type MascotSignals,
} from "@/lib/game/lobby-mascot";

const QUIET: MascotSignals = { isReady: false, partnerId: null };

describe("pickPlayerOutfit", () => {
  it("memakai busana provinsi asal", () => {
    expect(pickPlayerOutfit("Bali", "player-1")).toBe("bali");
  });

  it("memberi Nusa Sunda atau Jawa yang tetap sama bila provinsi belum punya busana", () => {
    const outfit = pickPlayerOutfit("", "player-1");
    expect(["sunda", "jawa"]).toContain(outfit);
    expect(pickPlayerOutfit("", "player-1")).toBe(outfit);
  });
});

describe("getBotOutfit", () => {
  it("memakai busana daerah bahasa yang dimainkan", () => {
    expect(getBotOutfit("jv")).toBe("jawa");
    expect(getBotOutfit("su")).toBe("sunda");
  });
});

describe("pickLobbyReaction", () => {
  it("bersorak saat pemain menjadi siap, tidak saat batal siap", () => {
    const ready = { ...QUIET, isReady: true };
    expect(pickLobbyReaction(QUIET, ready)).toBe("cheer");
    expect(pickLobbyReaction(ready, QUIET)).toBeNull();
  });

  it("melambai saat pemain lain masuk", () => {
    expect(pickLobbyReaction(QUIET, { ...QUIET, partnerId: "bot" })).toBe(
      "greeting",
    );
  });

  it("diam saat tidak ada yang berubah", () => {
    expect(pickLobbyReaction(QUIET, QUIET)).toBeNull();
  });
});
