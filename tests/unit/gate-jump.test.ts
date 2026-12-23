import { describe, expect, it } from "vitest";
import {
  fitFrameOnStage,
  placeAtGateGap,
  type FigureBounds,
} from "@/lib/game/gate-jump";

const STAGE_FIGURE: FigureBounds = {
  imageWidth: 480,
  imageHeight: 630,
  top: 30,
  bottom: 600,
  headX: 240,
};

const FRAME_FIGURE: FigureBounds = {
  imageWidth: 300,
  imageHeight: 400,
  top: 20,
  bottom: 390,
  headX: 150,
};

describe("fitFrameOnStage", () => {
  const stage = { left: 100, top: 200, width: 240, height: 315 };
  const frame = fitFrameOnStage(stage, STAGE_FIGURE, FRAME_FIGURE);
  const scale = frame.height / FRAME_FIGURE.imageHeight;

  it("gives the landing frame the same body height as the mascot", () => {
    const mascotHeight = (600 - 30) * (315 / 630);
    expect((FRAME_FIGURE.bottom - FRAME_FIGURE.top) * scale).toBeCloseTo(
      mascotHeight,
    );
  });

  it("puts the feet on the mascot's feet and the head over its head", () => {
    expect(frame.top + FRAME_FIGURE.bottom * scale).toBeCloseTo(200 + 300);
    expect(frame.left + FRAME_FIGURE.headX * scale).toBeCloseTo(100 + 120);
  });

  it("keeps the frame's aspect ratio", () => {
    expect(frame.width / frame.height).toBeCloseTo(300 / 400);
  });
});

describe("placeAtGateGap", () => {
  it("centres the head in the gate gap with the feet above the bottom edge", () => {
    const size = { width: 150, height: 200 };
    const start = placeAtGateGap(
      size,
      FRAME_FIGURE,
      { width: 1000, height: 800 },
      32,
    );
    const scale = size.height / FRAME_FIGURE.imageHeight;
    expect(start.left + FRAME_FIGURE.headX * scale).toBeCloseTo(500);
    expect(start.top + FRAME_FIGURE.bottom * scale).toBeCloseTo(800 - 32);
    expect(start).toMatchObject(size);
  });
});
