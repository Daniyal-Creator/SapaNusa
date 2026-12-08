import { describe, expect, it } from "vitest";
import { ATTACK_DAMAGE, ROUND_DURATION_MS } from "@/lib/game/duel";
import { BOT_PLAYER_ID } from "@/lib/game/bot";
import {
  replayDuel,
  settleBotAnswer,
  type BotPlannedRound,
  type StoredRound,
} from "@/lib/game/duel-rounds";

const PLAYERS = ["ayu", "bima"] as const;
const START = 1_000_000;
const DURING_ROUND = START + 2_000;

function round(overrides: Partial<StoredRound> & { round: number }) {
  return {
    startedAt: START,
    winnerId: null,
    lockedIds: [],
    ...overrides,
  } satisfies StoredRound;
}

describe("replayDuel", () => {
  it("keeps the first round open while nobody has answered", () => {
    const state = replayDuel(PLAYERS, [round({ round: 1 })], DURING_ROUND);
    expect(state.phase).toBe("answering");
    expect(state.roundNumber).toBe(1);
  });

  it("attacks the opponent of the round winner", () => {
    const state = replayDuel(
      PLAYERS,
      [round({ round: 1, winnerId: "ayu" })],
      DURING_ROUND,
    );
    expect(state.phase).toBe("round-over");
    expect(state.health).toEqual({ ayu: 100, bima: 100 - ATTACK_DAMAGE });
  });

  it("lets the other player win after one answered wrong", () => {
    const state = replayDuel(
      PLAYERS,
      [round({ round: 1, lockedIds: ["ayu"], winnerId: "bima" })],
      DURING_ROUND,
    );
    expect(state.roundWinnerId).toBe("bima");
    expect(state.wrongRounds.ayu).toEqual([1]);
  });

  it("ends the round without an attack when both answered wrong", () => {
    const state = replayDuel(
      PLAYERS,
      [round({ round: 1, lockedIds: ["ayu", "bima"] })],
      DURING_ROUND,
    );
    expect(state.phase).toBe("round-over");
    expect(state.roundWinnerId).toBeNull();
  });

  it("ends the round when its time is up", () => {
    const state = replayDuel(
      PLAYERS,
      [round({ round: 1 })],
      START + ROUND_DURATION_MS + 1,
    );
    expect(state.phase).toBe("round-over");
  });

  it("moves to the next started round", () => {
    const state = replayDuel(
      PLAYERS,
      [
        round({ round: 1, winnerId: "ayu" }),
        round({ round: 2, startedAt: START + 5_000 }),
        round({ round: 3, startedAt: null }),
      ],
      START + 6_000,
    );
    expect(state.phase).toBe("answering");
    expect(state.roundNumber).toBe(2);
    expect(state.health.bima).toBe(100 - ATTACK_DAMAGE);
  });
});

describe("settleBotAnswer", () => {
  const botRound = (overrides: Partial<BotPlannedRound> = {}) => ({
    ...round({ round: 1 }),
    botAnswerMs: 4_000,
    botIsCorrect: true,
    ...overrides,
  });

  it("waits until the planned moment", () => {
    expect(settleBotAnswer(botRound(), START + 3_999)).toEqual(botRound());
  });

  it("wins the round at the planned moment when right and nobody won yet", () => {
    expect(settleBotAnswer(botRound(), START + 4_000).winnerId).toBe(
      BOT_PLAYER_ID,
    );
  });

  it("locks itself when its planned answer is wrong", () => {
    const settled = settleBotAnswer(
      botRound({ botIsCorrect: false }),
      START + 5_000,
    );
    expect(settled.lockedIds).toEqual([BOT_PLAYER_ID]);
    expect(settled.winnerId).toBeNull();
  });

  it("stays out of a round the player already won", () => {
    const won = botRound({ winnerId: "ayu" });
    expect(settleBotAnswer(won, START + 5_000)).toEqual(won);
  });

  it("can still win after the player answered wrong", () => {
    const settled = settleBotAnswer(
      botRound({ lockedIds: ["ayu"] }),
      START + 5_000,
    );
    expect(settled.winnerId).toBe(BOT_PLAYER_ID);
  });
});
