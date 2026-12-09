import { describe, expect, it } from "vitest";
import {
  createWarningState,
  isSessionForfeited,
  OFF_TOPIC_LIMIT_MS,
  reduceWarnings,
  SILENCE_LIMIT_MS,
  type WarningEvent,
  type WarningKind,
} from "@/lib/game/roleplay-warnings";

function run(events: WarningEvent[]) {
  let state = createWarningState(0);
  const warnings: WarningKind[] = [];
  for (const event of events) {
    const step = reduceWarnings(state, event);
    state = step.state;
    if (step.warning) warnings.push(step.warning);
  }
  return { state, warnings };
}

const speech = (at: number, text = "Punten", hasKeyPhrase = true) =>
  ({ type: "speech", at, text, hasKeyPhrase }) as const;
const tick = (at: number) => ({ type: "tick", at }) as const;
const topic = (at: number, isOnTopic: boolean) =>
  ({ type: "topic", at, isOnTopic }) as const;

describe("reduceWarnings", () => {
  it("warns once after 20 seconds of silence, then restarts the count", () => {
    const { warnings } = run([
      tick(SILENCE_LIMIT_MS - 1),
      tick(SILENCE_LIMIT_MS),
      tick(SILENCE_LIMIT_MS + 1_000),
    ]);
    expect(warnings).toEqual(["silence"]);
  });

  it("does not warn about silence while someone keeps speaking", () => {
    const { warnings } = run([speech(15_000), tick(30_000)]);
    expect(warnings).toEqual([]);
  });

  it("warns about going off topic after 45 seconds without a key phrase", () => {
    const { warnings } = run([
      speech(10_000, "Cuacana panas", false),
      speech(25_000, "Leres", false),
      speech(40_000, "Muhun", false),
      tick(OFF_TOPIC_LIMIT_MS),
    ]);
    expect(warnings).toEqual(["off-topic"]);
  });

  it("warns right away about a blocked word", () => {
    expect(run([speech(1_000, "Dasar goblok!", false)]).warnings).toEqual([
      "profanity",
    ]);
  });

  it("forfeits the session after three warnings and stops counting", () => {
    const { state, warnings } = run([
      speech(1_000, "goblok"),
      speech(2_000, "bangsat"),
      speech(3_000, "kehed"),
      speech(4_000, "asu"),
    ]);
    expect(warnings).toHaveLength(3);
    expect(isSessionForfeited(state)).toBe(true);
  });

  it("warns when the AI finds the conversation off topic", () => {
    const { warnings } = run([topic(5_000, false)]);
    expect(warnings).toEqual(["off-topic"]);
  });

  it("holds the off-topic warning while the AI finds the talk on topic", () => {
    const { warnings } = run([
      speech(1_000, "Kados pundi kabaripun?", false),
      topic(OFF_TOPIC_LIMIT_MS - 1_000, true),
      speech(OFF_TOPIC_LIMIT_MS, "Sae, matur nuwun.", false),
      tick(OFF_TOPIC_LIMIT_MS + 1_000),
    ]);
    expect(warnings).toEqual([]);
  });
});
