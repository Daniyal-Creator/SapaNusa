import { describe, expect, it } from "vitest";
import {
  getLanguageOutfit,
  pickLobbyReaction,
  type MascotSignals,
} from "@/lib/game/lobby-mascot";

const QUIET: MascotSignals = { isReady: false, partnerId: null };

describe("getLanguageOutfit", () => {
  it("memakai busana daerah bahasa yang dimainkan", () => {
    expect(getLanguageOutfit("jv")).toBe("jawa");
    expect(getLanguageOutfit("su")).toBe("sunda");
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
