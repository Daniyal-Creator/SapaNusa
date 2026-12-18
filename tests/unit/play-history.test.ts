import { describe, expect, it } from "vitest";
import { toPlayHistoryEntry } from "@/lib/play-history";

describe("toPlayHistoryEntry", () => {
  it("describes a won duel with its language, WIB date, and XP", () => {
    expect(
      toPlayHistoryEntry({
        id: "event-1",
        source: "duel_win",
        languageCode: "jv",
        amount: 15,
        // 7 Des 23.30 UTC sudah 8 Des di WIB.
        createdAt: new Date("2026-12-07T23:30:00Z"),
      }),
    ).toEqual({
      id: "event-1",
      game: "duel",
      title: "Adu Kosakata · Bahasa Jawa",
      playedAt: "8 Des 2026",
      result: "Menang",
      outcome: "win",
      xp: 15,
    });
  });

  it.each([
    ["duel_lose", "duel", "Kalah", "lose"],
    ["roleplay", "roleplay", "Selesai", "finished"],
    ["ai_practice", "ai-practice", "Selesai", "finished"],
  ] as const)("maps %s to the %s game", (source, game, result, outcome) => {
    const entry = toPlayHistoryEntry({
      id: "event-2",
      source,
      languageCode: "su",
      amount: 5,
      createdAt: new Date("2026-12-08T03:00:00Z"),
    });
    expect(entry.game).toBe(game);
    expect(entry.result).toBe(result);
    expect(entry.outcome).toBe(outcome);
  });
});
