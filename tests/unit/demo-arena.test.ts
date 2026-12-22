import { describe, expect, it } from "vitest";
import {
  getArenaBackdrop,
  getArenaClash,
  getNusaPose,
} from "@/lib/game/demo-arena";
import type { DemoDuelState } from "@/lib/game/demo-duel";

const CORRECT = 1;
const WRONG = 0;

function revealWith(
  player: number | null,
  nusa: number | null,
): Pick<DemoDuelState, "phase" | "choices"> {
  return { phase: "reveal", choices: { player, nusa } };
}

describe("getArenaBackdrop", () => {
  it("uses the island backdrop for each language", () => {
    expect(getArenaBackdrop("min")).toBe("sumatera");
    expect(getArenaBackdrop("su")).toBe("jawa");
    expect(getArenaBackdrop("dyk")).toBe("kalimantan");
    expect(getArenaBackdrop("bug")).toBe("sulawesi");
  });

  it("splits the combined island groups per language", () => {
    expect(getArenaBackdrop("ban")).toBe("bali");
    expect(getArenaBackdrop("sas")).toBe("nusa-tenggara");
    expect(getArenaBackdrop("pap")).toBe("papua");
    expect(getArenaBackdrop("amb")).toBe("umum");
  });

  it("falls back to the general backdrop for unknown languages", () => {
    expect(getArenaBackdrop("xyz")).toBe("umum");
  });
});

describe("getArenaClash", () => {
  it("shows no clash while the question is still open", () => {
    expect(
      getArenaClash(
        { phase: "answering", choices: { player: WRONG, nusa: null } },
        CORRECT,
      ),
    ).toEqual({ attacker: null, isPlayerHit: false, isNusaHit: false });
  });

  it("lets Nusa attack when only the player is wrong or out of time", () => {
    expect(getArenaClash(revealWith(WRONG, CORRECT), CORRECT)).toEqual({
      attacker: "nusa",
      isPlayerHit: true,
      isNusaHit: false,
    });
    expect(getArenaClash(revealWith(null, CORRECT), CORRECT).attacker).toBe(
      "nusa",
    );
  });

  it("lets the player attack when only Nusa is wrong", () => {
    expect(getArenaClash(revealWith(CORRECT, WRONG), CORRECT)).toEqual({
      attacker: "player",
      isPlayerHit: false,
      isNusaHit: true,
    });
  });

  it("has no attacker when both are right or both are wrong", () => {
    expect(getArenaClash(revealWith(CORRECT, CORRECT), CORRECT)).toEqual({
      attacker: null,
      isPlayerHit: false,
      isNusaHit: false,
    });
    expect(getArenaClash(revealWith(WRONG, null), CORRECT)).toEqual({
      attacker: null,
      isPlayerHit: true,
      isNusaHit: true,
    });
  });
});

describe("getNusaPose", () => {
  it("thinks while the question is open", () => {
    expect(
      getNusaPose(
        { phase: "answering", choices: { player: null, nusa: CORRECT } },
        CORRECT,
        "draw",
      ),
    ).toBe("mikir");
  });

  it("attacks when right and gets hit when wrong", () => {
    expect(getNusaPose(revealWith(WRONG, CORRECT), CORRECT, "draw")).toBe(
      "nyerang",
    );
    expect(getNusaPose(revealWith(CORRECT, WRONG), CORRECT, "draw")).toBe(
      "kena",
    );
    expect(getNusaPose(revealWith(CORRECT, null), CORRECT, "draw")).toBe(
      "kena",
    );
  });

  it("celebrates or sulks based on the final outcome", () => {
    const finished = {
      phase: "finished",
      choices: { player: CORRECT, nusa: CORRECT },
    } as const;
    expect(getNusaPose(finished, CORRECT, "lose")).toBe("menang");
    expect(getNusaPose(finished, CORRECT, "win")).toBe("kalah");
  });
});
