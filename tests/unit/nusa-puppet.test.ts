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
      { outfit: "sunda", pose: "greeting", previousPose: "greeting" },
      SETTLED_TIMING,
    );
    expect(frame.joints["upper-arm-left"].rotation).toBe(60);
    expect(frame.mouth).toBe("grin");
    expect(frame.eyes).toEqual({ left: 1, right: 1 });
  });

  it("memindahkan sikap tubuh pelan-pelan dari pose sebelumnya", () => {
    const frame = getPuppetFrame(
      { outfit: "sunda", pose: "greeting", previousPose: "asking" },
      timing({ sincePoseChangeMs: 175 }),
    );
    expect(frame.joints["upper-arm-left"].rotation).toBeCloseTo(30);
  });

  it("melambai beberapa kali lalu diam", () => {
    const scene = {
      outfit: "sunda",
      pose: "greeting",
      previousPose: "greeting",
    } as const;
    const waving = getPuppetFrame(scene, timing({ sinceReactionMs: 130 }));
    const done = getPuppetFrame(scene, timing({ sinceReactionMs: 5000 }));
    expect(waving.joints["forearm-left"].rotation).toBeCloseTo(46);
    expect(done.joints["forearm-left"].rotation).toBe(30);
  });

  it("melompat ke atas saat girang", () => {
    const frame = getPuppetFrame(
      { outfit: "sunda", pose: "jumping", previousPose: "jumping" },
      timing({ sinceReactionMs: 225 }),
    );
    expect(frame.joints.body.offsetY).toBeCloseTo(-40);
  });

  it("mengedip sebelah mata saat mengacungkan jempol", () => {
    const frame = getPuppetFrame(
      { outfit: "sunda", pose: "thumbs-up", previousPose: "thumbs-up" },
      timing({ sinceReactionMs: 300 }),
    );
    expect(frame.eyes).toEqual({ left: 1, right: 0 });
  });

  it("memejamkan mata senang hanya selama bereaksi, lalu melek lagi", () => {
    const scene = {
      outfit: "sunda",
      pose: "happy",
      previousPose: "happy",
    } as const;
    expect(
      getPuppetFrame(scene, timing({ sinceReactionMs: 300 })).eyes,
    ).toEqual({ left: 0, right: 0 });
    expect(
      getPuppetFrame(scene, timing({ sinceReactionMs: 2000 })).eyes,
    ).toEqual({ left: 1, right: 1 });
  });

  it("tetap memejamkan mata senang selama masih berbicara", () => {
    const frame = getPuppetFrame(
      { outfit: "betawi", pose: "happy", previousPose: "happy" },
      timing({ sinceReactionMs: 2000, talkDurationMs: 2600 }),
    );
    expect(frame.eyes).toEqual({ left: 0, right: 0 });
  });

  it("melek di gambar diam untuk gerakan yang dikurangi", () => {
    const frame = getPuppetFrame(
      { outfit: "aceh", pose: "happy", previousPose: "happy" },
      SETTLED_TIMING,
    );
    expect(frame.eyes).toEqual({ left: 1, right: 1 });
  });

  it("mengangguk lalu kembali tegak", () => {
    const scene = {
      outfit: "sunda",
      pose: "happy",
      previousPose: "happy",
      cue: "nod",
    } as const;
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
      outfit: "sunda",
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
      { outfit: "sunda", pose: "asking", previousPose: "asking", cue: "think" },
      SETTLED_TIMING,
    );
    expect(frame.joints.head.rotation).toBeCloseTo(7 - 8);
    expect(frame.brows).not.toBeNull();
    expect(frame.gaze.y).toBeLessThan(0);
  });

  it("melirik ke arah yang diminta", () => {
    const frame = getPuppetFrame(
      { outfit: "sunda", pose: "asking", previousPose: "asking" },
      timing({ look: { x: 1, y: 0 } }),
    );
    expect(frame.gaze.x).toBeGreaterThan(0);
    expect(
      getPuppetFrame(
        { outfit: "sunda", pose: "asking", previousPose: "asking" },
        timing({ look: LOOK_AHEAD }),
      ).gaze.x,
    ).toBe(0);
  });

  it("berbicara selama balon bicaranya baru muncul", () => {
    const frame = getPuppetFrame(
      { outfit: "sunda", pose: "asking", previousPose: "asking" },
      timing({ sinceReactionMs: 0, talkDurationMs: 1000 }),
    );
    expect(frame.mouth).toBe("talk");
  });
});

describe("getPuppetFrame untuk busana daerah lain", () => {
  it("melompat kecil saat senang lalu kembali diam", () => {
    const scene = {
      outfit: "betawi",
      pose: "happy",
      previousPose: "happy",
    } as const;
    const hopping = getPuppetFrame(scene, timing({ sinceReactionMs: 210 }));
    const done = getPuppetFrame(scene, timing({ sinceReactionMs: 5000 }));
    expect(hopping.joints.body.offsetY).toBeLessThan(0);
    expect(done.joints.body.offsetY).toBe(0);
    expect(done.joints["upper-arm-left"].rotation).toBe(0);
  });

  it("menunduk saat sedih", () => {
    const frame = getPuppetFrame(
      { outfit: "aceh", pose: "sad", previousPose: "sad" },
      SETTLED_TIMING,
    );
    expect(frame.joints.head.offsetY).toBeGreaterThan(0);
  });

  it("hanya menggerakkan badan utuh dan kepala, dengan kepala tetap dekat kerah", () => {
    const MAX_HEAD_DEG = 4;
    const MAX_HEAD_SHIFT = 3;
    const scenes = [
      { outfit: "betawi", pose: "sad", previousPose: "sad", cue: "shake" },
      { outfit: "bali", pose: "asking", previousPose: "asking", cue: "think" },
      { outfit: "batak-toba", pose: "jumping", previousPose: "jumping" },
      { outfit: "sasak", pose: "greeting", previousPose: "greeting" },
      { outfit: "minang", pose: "confused", previousPose: "confused" },
    ] as const;
    for (const scene of scenes) {
      for (
        let sinceReactionMs = 0;
        sinceReactionMs < 2000;
        sinceReactionMs += 20
      ) {
        const frame = getPuppetFrame(
          scene,
          timing({ sinceReactionMs, look: { x: 1, y: 0 } }),
        );
        const { body, head, ...limbs } = frame.joints;
        for (const limb of Object.values(limbs)) {
          expect(limb).toEqual({ rotation: 0, offsetX: 0, offsetY: 0 });
        }
        expect(Math.abs(head.rotation)).toBeLessThanOrEqual(MAX_HEAD_DEG);
        expect(Math.abs(head.offsetX)).toBeLessThanOrEqual(MAX_HEAD_SHIFT);
        // Kepala yang menoleh tidak pernah terangkat dari kerah.
        expect(head.offsetY).toBeGreaterThanOrEqual(0);
        expect(Number.isFinite(body.offsetY)).toBe(true);
      }
    }
  });
});

describe("getPuppetFrame untuk busana daerah bersendi", () => {
  it("menggerakkan tangan seperti Nusa Sunda", () => {
    const scene = {
      outfit: "bugis",
      pose: "greeting",
      previousPose: "greeting",
    } as const;
    const frame = getPuppetFrame(scene, SETTLED_TIMING);
    const sunda = getPuppetFrame({ ...scene, outfit: "sunda" }, SETTLED_TIMING);
    expect(frame.joints).toEqual(sunda.joints);
    expect(frame.joints["upper-arm-left"].rotation).not.toBe(0);
  });

  it("memakai wajah senang hanya selama bereaksi", () => {
    const scene = {
      outfit: "jateng",
      pose: "happy",
      previousPose: "happy",
    } as const;
    expect(getPuppetFrame(scene, timing({ sinceReactionMs: 300 })).face).toBe(
      "happy",
    );
    expect(
      getPuppetFrame(scene, timing({ sinceReactionMs: 2000 })).face,
    ).toBeNull();
  });

  it("kaget sekilas lalu senang saat busananya berganti", () => {
    const scene = {
      outfit: "aceh",
      pose: "delighted",
      previousPose: "asking",
    } as const;
    expect(getPuppetFrame(scene, timing({ sinceReactionMs: 100 })).face).toBe(
      "surprised",
    );
    expect(getPuppetFrame(scene, timing({ sinceReactionMs: 900 })).face).toBe(
      "happy",
    );
  });

  it("tetap sedih, bosan, atau bingung sampai reaksi berikutnya", () => {
    for (const pose of ["sad", "bored", "confused"] as const) {
      const frame = getPuppetFrame(
        { outfit: "malut", pose, previousPose: pose },
        timing({ sinceReactionMs: 60_000 }),
      );
      expect(frame.face).toBe(pose);
    }
  });

  it("memakai wajah netral saat menyapa", () => {
    const frame = getPuppetFrame(
      { outfit: "papua", pose: "greeting", previousPose: "greeting" },
      timing({ sinceReactionMs: 300 }),
    );
    expect(frame.face).toBeNull();
  });
});

describe("getPuppetFrame untuk busana yang digambar utuh", () => {
  it("memakai wajah kaget dan bingung bersama", () => {
    const frame = getPuppetFrame(
      { outfit: "betawi", pose: "confused", previousPose: "confused" },
      SETTLED_TIMING,
    );
    expect(frame.face).toBe("confused");
  });
});

describe("getPuppetFrame untuk Nusa Jawa di hero", () => {
  it("berdiri diam dengan senyum tertutup dan mata melek", () => {
    const frame = getPuppetFrame(
      { outfit: "jawa", pose: "calm", previousPose: "calm" },
      timing({ sinceReactionMs: 0 }),
    );
    expect(frame.mouth).toBe("smile");
    expect(frame.eyes).toEqual({ left: 1, right: 1 });
    expect(frame.joints["upper-arm-left"].rotation).toBe(0);
  });

  it("bernapas dan mengayun ekor selama diam", () => {
    const scene = {
      outfit: "jawa",
      pose: "calm",
      previousPose: "calm",
    } as const;
    const quarterBreath = getPuppetFrame(scene, timing({ clockMs: 900 }));
    expect(quarterBreath.joints.head.offsetY).toBeCloseTo(2);
    expect(quarterBreath.joints.tail.rotation).not.toBe(0);
  });

  it("gembira dengan tangan terangkat, senyum lebar, dan mata tetap melek", () => {
    const frame = getPuppetFrame(
      { outfit: "jawa", pose: "cheer", previousPose: "cheer" },
      timing({ sinceReactionMs: 210 }),
    );
    expect(frame.mouth).toBe("grin");
    expect(frame.eyes).toEqual({ left: 1, right: 1 });
    expect(frame.joints.body.offsetY).toBeCloseTo(-18);
    expect(frame.brows).not.toBeNull();
  });

  it("menyambut tanpa menekuk siku supaya tangan menyambung dengan lengan baju", () => {
    for (const pose of ["welcome-wave", "welcome-cheer"] as const) {
      for (const sinceReactionMs of [0, 130, 390, 2000]) {
        const { joints } = getPuppetFrame(
          { outfit: "sunda", pose, previousPose: pose },
          timing({ sinceReactionMs }),
        );
        expect(joints["forearm-left"].rotation).toBe(0);
        expect(joints["forearm-right"].rotation).toBe(0);
        expect(joints["upper-arm-left"].rotation).toBeGreaterThan(0);
      }
    }
  });

  it("tetap diam di gambar untuk gerakan yang dikurangi", () => {
    const frame = getPuppetFrame(
      { outfit: "jawa", pose: "calm", previousPose: "calm" },
      SETTLED_TIMING,
    );
    expect(frame.joints.head.offsetY).toBe(0);
    expect(frame.joints.tail.rotation).toBe(0);
  });
});
