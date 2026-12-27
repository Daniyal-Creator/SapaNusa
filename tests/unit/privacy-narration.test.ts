import { describe, expect, it } from "vitest";
import {
  INITIAL_NARRATION,
  isNarrationFinished,
  NARRATION_TICK_MS,
  reducePrivacyNarration,
  SECTION_DURATION_MS,
  type PrivacyNarration,
  type PrivacyNarrationAction,
} from "@/lib/privacy-narration";

const SECTION_COUNT = 3;
const TICKS_PER_SECTION = SECTION_DURATION_MS / NARRATION_TICK_MS;

function apply(
  narration: PrivacyNarration,
  kind: PrivacyNarrationAction["kind"],
  times = 1,
) {
  let current = narration;
  for (let count = 0; count < times; count += 1) {
    current = reducePrivacyNarration(current, { kind }, SECTION_COUNT);
  }
  return current;
}

describe("reducePrivacyNarration", () => {
  it("lanjut sendiri tepat setelah 20 detik", () => {
    expect(SECTION_DURATION_MS).toBe(20_000);
    const almostDone = apply(
      INITIAL_NARRATION,
      "ticked",
      TICKS_PER_SECTION - 1,
    );
    expect(almostDone.sectionIndex).toBe(0);
    expect(apply(almostDone, "ticked")).toEqual({
      sectionIndex: 1,
      elapsedMs: 0,
      isPaused: false,
    });
  });

  it("memulai hitungan baru saat pengguna menekan Lanjutkan", () => {
    const halfway = apply(INITIAL_NARRATION, "ticked", TICKS_PER_SECTION / 2);
    expect(apply(halfway, "advanced")).toEqual({
      sectionIndex: 1,
      elapsedMs: 0,
      isPaused: false,
    });
  });

  it("tidak mundur dari bagian pertama", () => {
    expect(apply(INITIAL_NARRATION, "went-back")).toBe(INITIAL_NARRATION);
  });

  it("menahan waktu selama dijeda lalu meneruskannya", () => {
    const paused = apply(
      apply(INITIAL_NARRATION, "ticked", 4),
      "pause-toggled",
    );
    expect(apply(paused, "ticked", TICKS_PER_SECTION)).toBe(paused);
    const resumed = apply(apply(paused, "pause-toggled"), "ticked");
    expect(resumed.elapsedMs).toBe(5 * NARRATION_TICK_MS);
  });

  it("berhenti di bagian terakhir dan bisa diulang", () => {
    const finished = apply(
      INITIAL_NARRATION,
      "ticked",
      TICKS_PER_SECTION * SECTION_COUNT,
    );
    expect(isNarrationFinished(finished, SECTION_COUNT)).toBe(true);
    expect(apply(finished, "ticked")).toBe(finished);
    expect(apply(finished, "restarted")).toEqual(INITIAL_NARRATION);
  });
});
