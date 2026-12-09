import { describe, expect, it } from "vitest";
import {
  decideChunk,
  MAX_CHUNK_MS,
  startChunk,
  trackVoice,
  type ChunkState,
} from "@/lib/speech/speech-chunks";

const SAMPLE_MS = 100;

function speakFor(state: ChunkState, fromMs: number, toMs: number) {
  let next = state;
  for (let now = fromMs; now < toMs; now += SAMPLE_MS) {
    next = trackVoice(next, { isVoice: true, now, sampleMs: SAMPLE_MS });
  }
  return next;
}

describe("decideChunk", () => {
  it("keeps recording while the player is still talking", () => {
    const state = speakFor(startChunk(0), 0, 2_000);
    expect(decideChunk(state, 2_000)).toBe("keep");
  });

  it("sends the chunk once the player pauses after speaking", () => {
    const state = speakFor(startChunk(0), 0, 2_000);
    expect(decideChunk(state, 2_900)).toBe("send");
  });

  it("discards a short click instead of sending it", () => {
    const state = speakFor(startChunk(0), 0, 200);
    expect(decideChunk(state, 1_200)).toBe("discard");
  });

  it("discards a silent chunk at the length limit", () => {
    expect(decideChunk(startChunk(0), MAX_CHUNK_MS)).toBe("discard");
  });

  it("cuts a long uninterrupted turn at the length limit", () => {
    const state = speakFor(startChunk(0), 0, MAX_CHUNK_MS);
    expect(decideChunk(state, MAX_CHUNK_MS)).toBe("send");
  });
});
