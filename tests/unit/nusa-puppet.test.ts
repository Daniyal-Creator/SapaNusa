import { describe, expect, it } from "vitest";
import {
  getPuppetFrame,
  LOOK_AHEAD,
  SETTLED_TIMING,
  type PuppetTiming,
} from "@/lib/nusa-puppet";

const BETWEEN_BLINKS_MS = 1000;

function timing(overrides: Partial<PuppetTiming>): PuppetTiming {
  return {
    ...SETTLED_TIMING,
    clockMs: BETWEEN_BLINKS_MS,
    ...overrides,
  };
}

describe("getPuppetFrame", () => {
  it("menahan sikap pose setelah gerakannya selesai", () => {
    const frame = getPuppetFrame(
      { pose: "greeting", previousPose: "greeting" },
      SETTLED_TIMING,
    );
    expect(frame.joints["upper-arm-left"].rotation).toBe(60);
    expect(frame.mouth).toBe("grin");
    expect(frame.eyes).toEqual({ left: 1, right: 1 });
  });

  it("memindahkan sikap tubuh pelan-pelan dari pose sebelumnya", () => {
    const frame = getPuppetFrame(
      { pose: "greeting", previousPose: "asking" },
      timing({ sincePoseChangeMs: 175 }),
    );
    expect(frame.joints["upper-arm-left"].rotation).toBeCloseTo(30);
  });

  it("melambai beberapa kali lalu diam", () => {
    const scene = { pose: "greeting", previousPose: "greeting" } as const;
    const waving = getPuppetFrame(scene, timing({ sinceReactionMs: 130 }));
    const done = getPuppetFrame(scene, timing({ sinceReactionMs: 5000 }));
    expect(waving.joints["forearm-left"].rotation).toBeCloseTo(46);
    expect(done.joints["forearm-left"].rotation).toBe(30);
  });

  it("melompat ke atas saat girang", () => {
    const frame = getPuppetFrame(
      { pose: "jumping", previousPose: "jumping" },
      timing({ sinceReactionMs: 225 }),
    );
    expect(frame.joints.body.offsetY).toBeCloseTo(-40);
  });

  it("mengedip sebelah mata saat mengacungkan jempol", () => {
    const frame = getPuppetFrame(
      { pose: "thumbs-up", previousPose: "thumbs-up" },
      SETTLED_TIMING,
    );
    expect(frame.eyes).toEqual({ left: 1, right: 0 });
  });

  it("mengangguk lalu kembali tegak", () => {
    const scene = { pose: "happy", previousPose: "happy", cue: "nod" } as const;
    expect(
      getPuppetFrame(scene, timing({ sinceReactionMs: 190 })).joints.head
        .offsetY,
    ).toBeGreaterThan(0);
    expect(
      getPuppetFrame(scene, timing({ sinceReactionMs: 5000 })).joints.head
        .offsetY,
    ).toBe(0);
  });

  it("menggeleng ke kanan lalu ke kiri", () => {
    const scene = {
      pose: "surprised",
      previousPose: "surprised",
      cue: "shake",
    } as const;
    const first = getPuppetFrame(scene, timing({ sinceReactionMs: 65 }));
    const second = getPuppetFrame(scene, timing({ sinceReactionMs: 195 }));
    expect(first.joints.head.rotation).toBeGreaterThan(0);
    expect(second.joints.head.rotation).toBeLessThan(0);
  });

  it("memiringkan kepala, mengangkat alis, dan melirik ke atas saat menimbang", () => {
    const frame = getPuppetFrame(
      { pose: "asking", previousPose: "asking", cue: "think" },
      SETTLED_TIMING,
    );
    expect(frame.joints.head.rotation).toBeCloseTo(7 - 8);
    expect(frame.brows).not.toBeNull();
    expect(frame.gaze.y).toBeLessThan(0);
  });

  it("melirik ke arah yang diminta", () => {
    const frame = getPuppetFrame(
      { pose: "asking", previousPose: "asking" },
      timing({ look: { x: 1, y: 0 } }),
    );
    expect(frame.gaze.x).toBeGreaterThan(0);
    expect(
      getPuppetFrame(
        { pose: "asking", previousPose: "asking" },
        timing({ look: LOOK_AHEAD }),
      ).gaze.x,
    ).toBe(0);
  });

  it("berbicara selama balon bicaranya baru muncul", () => {
    const frame = getPuppetFrame(
      { pose: "asking", previousPose: "asking" },
      timing({ sinceReactionMs: 0, talkDurationMs: 1000 }),
    );
    expect(frame.mouth).toBe("talk");
  });
});
