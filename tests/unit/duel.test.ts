import { describe, expect, it } from "vitest";
import {
  ATTACK_DAMAGE,
  createDuel,
  getDuelOutcome,
  getRoundStatus,
  isLocked,
  reduceDuel,
  ROUND_COUNT,
  ROUND_DURATION_MS,
  type DuelEvent,
  type DuelState,
} from "@/lib/game/duel";
import { MAX_HEALTH } from "@/lib/game/health";

const ALICE = "alice";
const BOB = "bob";

const timeout: DuelEvent = { type: "timeout" };
const nextRound: DuelEvent = { type: "next-round" };

function answer(
  playerId: string,
  isCorrect: boolean,
  elapsedMs = 2_000,
): DuelEvent {
  return { type: "answer", playerId, isCorrect, elapsedMs };
}

function startDuel() {
  return createDuel([ALICE, BOB]);
}

function play(state: DuelState, ...events: DuelEvent[]) {
  return events.reduce(reduceDuel, state);
}

function repeatRounds(count: number, ...roundEvents: DuelEvent[]) {
  return Array.from({ length: count }, () => [
    ...roundEvents,
    nextRound,
  ]).flat();
}

describe("reduceDuel", () => {
  it("starts both players at full health in the first round", () => {
    const state = startDuel();

    expect(state).toMatchObject({
      phase: "answering",
      roundNumber: 1,
      roundWinnerId: null,
    });
    expect(state.health).toEqual({ [ALICE]: MAX_HEALTH, [BOB]: MAX_HEALTH });
  });

  it("lets the first correct answer attack the rival and end the round", () => {
    const state = play(startDuel(), answer(ALICE, true));

    expect(state.phase).toBe("round-over");
    expect(state.roundWinnerId).toBe(ALICE);
    expect(state.health).toEqual({
      [ALICE]: MAX_HEALTH,
      [BOB]: MAX_HEALTH - ATTACK_DAMAGE,
    });
  });

  it("ignores a correct answer that arrives after the round has a winner", () => {
    const state = play(startDuel(), answer(ALICE, true), answer(BOB, true));

    expect(state.roundWinnerId).toBe(ALICE);
    expect(state.health[BOB]).toBe(MAX_HEALTH - ATTACK_DAMAGE);
    expect(state.health[ALICE]).toBe(MAX_HEALTH);
  });

  it("locks a player after a wrong answer without costing health", () => {
    const locked = play(startDuel(), answer(ALICE, false));

    expect(isLocked(locked, ALICE)).toBe(true);
    expect(isLocked(locked, BOB)).toBe(false);
    expect(locked.phase).toBe("answering");
    expect(locked.health).toEqual({ [ALICE]: MAX_HEALTH, [BOB]: MAX_HEALTH });
    expect(play(locked, answer(ALICE, true))).toBe(locked);
  });

  it("lets the rival win a round the other player answered wrong", () => {
    const state = play(startDuel(), answer(ALICE, false), answer(BOB, true));

    expect(state.roundWinnerId).toBe(BOB);
    expect(state.health[ALICE]).toBe(MAX_HEALTH - ATTACK_DAMAGE);
  });

  it("ends the round without an attack when both players answer wrong", () => {
    const state = play(startDuel(), answer(ALICE, false), answer(BOB, false));

    expect(state.phase).toBe("round-over");
    expect(state.roundWinnerId).toBeNull();
    expect(state.health).toEqual({ [ALICE]: MAX_HEALTH, [BOB]: MAX_HEALTH });
  });

  it("ends the round without an attack when time runs out", () => {
    const state = play(startDuel(), timeout);

    expect(state.phase).toBe("round-over");
    expect(state.roundWinnerId).toBeNull();
    expect(state.health).toEqual({ [ALICE]: MAX_HEALTH, [BOB]: MAX_HEALTH });
  });

  it("rejects an answer later than the round duration", () => {
    const state = startDuel();

    expect(play(state, answer(ALICE, true, ROUND_DURATION_MS + 1))).toBe(state);
    expect(
      play(state, answer(ALICE, true, ROUND_DURATION_MS)).roundWinnerId,
    ).toBe(ALICE);
  });

  it("rejects an answer that arrives after the time ran out", () => {
    const state = play(startDuel(), timeout, answer(ALICE, true));

    expect(state.roundWinnerId).toBeNull();
    expect(state.health[BOB]).toBe(MAX_HEALTH);
  });

  it("ignores answers from players who are not in the match", () => {
    const state = startDuel();

    expect(play(state, answer("stranger", true))).toBe(state);
  });

  it("starts the next round with no winner and nobody locked", () => {
    const state = play(
      startDuel(),
      answer(ALICE, false),
      answer(BOB, true),
      nextRound,
    );

    expect(state).toMatchObject({
      phase: "answering",
      roundNumber: 2,
      roundWinnerId: null,
    });
    expect(isLocked(state, ALICE)).toBe(false);
    expect(state.wrongRounds[ALICE]).toEqual([1]);
    expect(state.wrongRounds[BOB]).toEqual([]);
  });

  it("does not start the next round while the current one is open", () => {
    const state = startDuel();

    expect(play(state, nextRound)).toBe(state);
  });

  it("finishes when a player's health reaches zero", () => {
    const almostDone = play(
      startDuel(),
      ...repeatRounds(4, answer(ALICE, true)),
    );
    const finished = play(almostDone, answer(ALICE, true), nextRound);

    expect(almostDone).toMatchObject({ phase: "answering", roundNumber: 5 });
    expect(finished).toMatchObject({ phase: "finished", roundNumber: 5 });
    expect(finished.health[BOB]).toBe(0);
  });

  it("finishes after the last round when both players still have health", () => {
    const state = play(startDuel(), ...repeatRounds(ROUND_COUNT, timeout));

    expect(state).toMatchObject({
      phase: "finished",
      roundNumber: ROUND_COUNT,
    });
  });
});

describe("getDuelOutcome", () => {
  it.each([
    [{ [ALICE]: 80, [BOB]: 60 }, "win", "lose"],
    [{ [ALICE]: 20, [BOB]: 60 }, "lose", "win"],
    [{ [ALICE]: 40, [BOB]: 40 }, "draw", "draw"],
  ])("compares remaining health %o", (health, aliceOutcome, bobOutcome) => {
    const state = { ...startDuel(), health };

    expect(getDuelOutcome(state, ALICE)).toBe(aliceOutcome);
    expect(getDuelOutcome(state, BOB)).toBe(bobOutcome);
  });
});

describe("getRoundStatus", () => {
  it("describes an open round and a locked player", () => {
    const locked = play(startDuel(), answer(ALICE, false));

    expect(getRoundStatus(startDuel(), ALICE)).toBe("open");
    expect(getRoundStatus(locked, ALICE)).toBe("locked");
    expect(getRoundStatus(locked, BOB)).toBe("open");
  });

  it("describes who won a finished round", () => {
    const won = play(startDuel(), answer(ALICE, true));
    const unanswered = play(startDuel(), timeout);

    expect(getRoundStatus(won, ALICE)).toBe("won");
    expect(getRoundStatus(won, BOB)).toBe("lost");
    expect(getRoundStatus(unanswered, ALICE)).toBe("no-winner");
  });
});

describe("reduceDuel start-round", () => {
  const PLAYER_IDS = ["ayu", "bima"] as const;

  it("catches up to a later round announced by the server", () => {
    const state = reduceDuel(createDuel(PLAYER_IDS), {
      type: "start-round",
      roundNumber: 3,
    });
    expect(state.roundNumber).toBe(3);
    expect(state.phase).toBe("answering");
  });

  it("ignores an announcement for the round already being played", () => {
    const state = createDuel(PLAYER_IDS);
    expect(reduceDuel(state, { type: "start-round", roundNumber: 1 })).toBe(
      state,
    );
  });
});
