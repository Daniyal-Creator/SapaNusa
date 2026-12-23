import { describe, expect, it } from "vitest";
import {
  clampGameTourStepIndex,
  GAME_TOUR_CONTEXTS,
  GAME_TOUR_SEEN_VALUE,
  GAME_TOUR_STEPS,
  GAME_TOUR_STORAGE_KEY_PREFIX,
  getGameTourSteps,
  getGameTourStorageKey,
  getNextGameTourStepIndex,
  getPreviousGameTourStepIndex,
  isGameTourBlocking,
  shouldAutoStartGameTour,
} from "@/lib/game-tour";
import {
  hasSeenGameTour,
  markGameTourSeen,
  subscribeGameTourStorage,
  type TourStorage,
} from "@/lib/game-tour-storage";
import { UI_TEXT } from "@/lib/ui-text";

function createMemoryStorage(): TourStorage & { entries: Map<string, string> } {
  const entries = new Map<string, string>();
  return {
    entries,
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => {
      entries.set(key, value);
    },
  };
}

const brokenStorage: TourStorage = {
  getItem: () => {
    throw new Error("blocked");
  },
  setItem: () => {
    throw new Error("blocked");
  },
};

describe("game tour steps", () => {
  it("gives every context at least one step with copy", () => {
    for (const context of GAME_TOUR_CONTEXTS) {
      const steps = GAME_TOUR_STEPS[context];
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) {
        expect(UI_TEXT.gameTour.steps[step.id].title).not.toBe("");
      }
    }
  });

  it("highlights the health, timer and answers in the duel arena", () => {
    expect(GAME_TOUR_STEPS["duel-match"].map(({ target }) => target)).toEqual([
      "duel-own-health",
      "duel-opponent-health",
      "duel-timer",
      "duel-options",
    ]);
  });

  it("drops steps whose target is not on screen", () => {
    expect(
      getGameTourSteps("roleplay-lobby", ["room-code"]).map(({ id }) => id),
    ).toEqual(["roleplay-language", "roleplay-mode", "roleplay-ready"]);
    expect(getGameTourSteps("roleplay-lobby")).toHaveLength(
      GAME_TOUR_STEPS["roleplay-lobby"].length,
    );
  });
});

describe("game tour storage key", () => {
  it("is separate per context and per learner", () => {
    expect(getGameTourStorageKey("duel-lobby", "user-1")).toBe(
      `${GAME_TOUR_STORAGE_KEY_PREFIX}duel-lobby:user-1`,
    );
    expect(getGameTourStorageKey("duel-lobby", "user-1")).not.toBe(
      getGameTourStorageKey("duel-match", "user-1"),
    );
    expect(getGameTourStorageKey("duel-lobby", "user-1")).not.toBe(
      getGameTourStorageKey("duel-lobby", "user-2"),
    );
  });
});

describe("game tour start rules", () => {
  it("auto-starts only the first time and only when allowed", () => {
    expect(
      shouldAutoStartGameTour({
        hasSeenTour: false,
        canAutoStart: true,
        stepCount: 3,
      }),
    ).toBe(true);
    expect(
      shouldAutoStartGameTour({
        hasSeenTour: true,
        canAutoStart: true,
        stepCount: 3,
      }),
    ).toBe(false);
    expect(
      shouldAutoStartGameTour({
        hasSeenTour: false,
        canAutoStart: false,
        stepCount: 3,
      }),
    ).toBe(false);
    expect(
      shouldAutoStartGameTour({
        hasSeenTour: false,
        canAutoStart: true,
        stepCount: 0,
      }),
    ).toBe(false);
  });

  it("never blocks clicks when replayed during a live match or session", () => {
    expect(isGameTourBlocking("duel-match", false)).toBe(true);
    expect(isGameTourBlocking("duel-match", true)).toBe(false);
    expect(isGameTourBlocking("roleplay-session", true)).toBe(false);
    expect(isGameTourBlocking("duel-lobby", true)).toBe(true);
    expect(isGameTourBlocking("roleplay-lobby", true)).toBe(true);
  });
});

describe("game tour navigation", () => {
  it("moves within the step list", () => {
    expect(getNextGameTourStepIndex(0, 3)).toBe(1);
    expect(getNextGameTourStepIndex(2, 3)).toBeNull();
    expect(getPreviousGameTourStepIndex(1)).toBe(0);
    expect(getPreviousGameTourStepIndex(0)).toBeNull();
  });

  it("keeps the step index inside the list when steps disappear", () => {
    expect(clampGameTourStepIndex(3, 2)).toBe(1);
    expect(clampGameTourStepIndex(-1, 2)).toBe(0);
    expect(clampGameTourStepIndex(1, 0)).toBe(0);
  });
});

describe("game tour storage", () => {
  it("remembers a finished or skipped tour per learner and context", () => {
    const storage = createMemoryStorage();
    expect(hasSeenGameTour(storage, "duel-lobby", "user-1")).toBe(false);

    markGameTourSeen(storage, "duel-lobby", "user-1");

    expect(hasSeenGameTour(storage, "duel-lobby", "user-1")).toBe(true);
    expect(hasSeenGameTour(storage, "duel-match", "user-1")).toBe(false);
    expect(hasSeenGameTour(storage, "duel-lobby", "user-2")).toBe(false);
    expect(
      storage.entries.get(getGameTourStorageKey("duel-lobby", "user-1")),
    ).toBe(GAME_TOUR_SEEN_VALUE);
  });

  it("notifies subscribers when a tour is marked as seen", () => {
    const storage = createMemoryStorage();
    let notifications = 0;
    const unsubscribe = subscribeGameTourStorage(() => {
      notifications += 1;
    });

    markGameTourSeen(storage, "roleplay-session", "user-1");
    unsubscribe();
    markGameTourSeen(storage, "roleplay-session", "user-1");

    expect(notifications).toBe(1);
  });

  it("treats unreadable storage as seen so the tour does not loop", () => {
    expect(hasSeenGameTour(null, "duel-lobby", "user-1")).toBe(true);
    expect(hasSeenGameTour(brokenStorage, "duel-lobby", "user-1")).toBe(true);
    expect(() =>
      markGameTourSeen(brokenStorage, "duel-lobby", "user-1"),
    ).not.toThrow();
  });
});
