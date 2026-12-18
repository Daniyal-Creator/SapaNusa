import { describe, expect, it } from "vitest";
import {
  combinePathBounds,
  computeZoomTransform,
  getPathBounds,
  parseViewBox,
  viewBoxToBounds,
} from "@/lib/map/map-zoom";

describe("parseViewBox", () => {
  it("parses a four-number SVG viewBox string", () => {
    expect(parseViewBox("0 0 1000 368")).toEqual({
      x: 0,
      y: 0,
      width: 1000,
      height: 368,
    });
  });

  it("falls back to default dimensions on malformed input", () => {
    expect(parseViewBox("invalid")).toEqual({
      x: 0,
      y: 0,
      width: 1000,
      height: 368,
    });
  });
});

describe("getPathBounds", () => {
  it("computes bounding box, center, and area from SVG path coordinates", () => {
    const bounds = getPathBounds("M10 20 L50 20 L50 60 L10 60 Z");
    expect(bounds).toEqual({
      minX: 10,
      minY: 20,
      maxX: 50,
      maxY: 60,
      width: 40,
      height: 40,
      cx: 30,
      cy: 40,
      area: 1600,
    });
  });
});

describe("computeZoomTransform", () => {
  it("zooms deeply into small provinces such as DKI Jakarta", () => {
    const viewBox = parseViewBox("0 0 1000 368");
    const jakartaBounds = getPathBounds(
      "M253.8 260.7 L259.9 260.7 L259.9 266.9 L253.8 266.9 Z",
    );
    const zoom = computeZoomTransform(jakartaBounds, viewBox);

    expect(zoom.scale).toBeGreaterThan(25);
    expect(zoom.scale).toBeLessThanOrEqual(36);
  });

  it("centers the target bounds inside the viewBox", () => {
    const viewBox = parseViewBox("0 0 1000 368");
    const bounds = getPathBounds("M247 257 L301 257 L301 298 L247 298 Z");
    const zoom = computeZoomTransform(bounds, viewBox);

    const projectedCenterX = zoom.tx + zoom.scale * bounds.cx;
    const projectedCenterY = zoom.ty + zoom.scale * bounds.cy;

    expect(projectedCenterX).toBeCloseTo(500, 1);
    expect(projectedCenterY).toBeCloseTo(184, 1);
  });

  it("shifts horizontal focus left when a right sidebar overlay is open", () => {
    const viewBox = parseViewBox("0 0 1000 368");
    const bounds = getPathBounds("M247 257 L301 257 L301 298 L247 298 Z");
    const zoom = computeZoomTransform(bounds, viewBox, 0.35);

    const projectedCenterX = zoom.tx + zoom.scale * bounds.cx;
    expect(projectedCenterX).toBeCloseTo(350, 1);
  });

  it("frames the Java island viewBox cleanly with custom fill ratio", () => {
    const indonesia = parseViewBox("0 0 1000 368");
    const javaBounds = viewBoxToBounds(parseViewBox("211 245 251 83"));
    const zoom = computeZoomTransform(javaBounds, indonesia, 0.5, 0.9);

    expect(zoom.scale).toBeGreaterThan(3.5);
    expect(zoom.tx + zoom.scale * javaBounds.cx).toBeCloseTo(500, 1);
    expect(zoom.ty + zoom.scale * javaBounds.cy).toBeCloseTo(184, 1);
  });

  it("combines multiple province bounds into one enclosing bounding box", () => {
    const west = getPathBounds("M219 256 L256 280 Z");
    const east = getPathBounds("M345 252 L454 319 Z");
    expect(combinePathBounds([west, east])).toEqual({
      minX: 219,
      minY: 252,
      maxX: 454,
      maxY: 319,
      width: 235,
      height: 67,
      cx: 336.5,
      cy: 285.5,
      area: 235 * 67,
    });
  });
});
