import { describe, expect, it } from "vitest";
import {
  cityLabelSizing,
  COMPACT_LABEL_HEIGHT,
  FULL_LABEL_HEIGHT,
  layoutCityLabels,
  MAX_LABEL_SCREEN_RATIO,
} from "@/lib/map/city-label-layout";
import {
  computeZoomTransform,
  getPathBounds,
  parseViewBox,
  screenPxPerViewBoxUnit,
  visibleMapRect,
} from "@/lib/map/map-zoom";
import {
  findCitiesByProvince,
  REGIONAL_LANGUAGES,
} from "@/lib/map/regional-languages";

const WIDTH = 114;
const BELOW_PIN = { dx: 0, dy: 5 };

describe("layoutCityLabels", () => {
  it("keeps a lone label under its pin", () => {
    const layout = layoutCityLabels(
      [{ id: "a", x: 0, y: 0, width: WIDTH }],
      FULL_LABEL_HEIGHT,
    );
    expect(layout.get("a")).toEqual(BELOW_PIN);
  });

  it("moves a label that would cover a nearby label", () => {
    const layout = layoutCityLabels(
      [
        { id: "a", x: 0, y: 0, width: WIDTH },
        { id: "b", x: 70, y: 15, width: WIDTH },
      ],
      FULL_LABEL_HEIGHT,
    );
    expect(layout.get("a")).toEqual(BELOW_PIN);
    expect(layout.get("b")).not.toEqual(BELOW_PIN);
    expect(layout.get("b")).not.toBeNull();
  });

  it("hides a label when every spot around the exact same point is taken", () => {
    const sameSpot = ["first", "second", "third", "fourth", "fifth"].map(
      (id) => ({ id, x: 0, y: 0, width: WIDTH }),
    );
    const layout = layoutCityLabels(sameSpot, FULL_LABEL_HEIGHT);
    expect(layout.get("first")).not.toBeNull();
    expect(layout.get("fourth")).not.toBeNull();
    expect(layout.get("fifth")).toBeNull();
  });

  it("moves a label away from the map edge", () => {
    const layout = layoutCityLabels(
      [{ id: "a", x: 0, y: 290, width: WIDTH }],
      FULL_LABEL_HEIGHT,
      { left: -200, top: 0, right: 200, bottom: 300 },
    );
    expect(layout.get("a")?.dy).toBeLessThan(0);
  });

  it("hides a label that fits nowhere inside the map", () => {
    const layout = layoutCityLabels(
      [{ id: "a", x: 0, y: 30, width: WIDTH }],
      FULL_LABEL_HEIGHT,
      { left: -20, top: 0, right: 20, bottom: 40 },
    );
    expect(layout.get("a")).toBeNull();
  });

  it("keeps all city labels visible in Jawa Barat and Jawa Tengah on Java view", () => {
    const javaViewBox = parseViewBox("211 245 251 83");
    const elementSize = { width: 760, height: 320 };
    const pxPerUnit = screenPxPerViewBoxUnit(javaViewBox, elementSize);

    const cases = [
      {
        code: "su",
        provinceId: "jawa-barat",
        boundsPath: "M247 257.1 L301.6 257.1 L301.6 298.4 L247 298.4 Z",
      },
      {
        code: "jv",
        provinceId: "jawa-tengah",
        boundsPath: "M295.6 267.6 L362.2 267.6 L362.2 306.9 L295.6 306.9 Z",
      },
    ];

    for (const item of cases) {
      const language = REGIONAL_LANGUAGES.find(
        (entry) => entry.code === item.code,
      );
      expect(language).toBeDefined();
      const cities = findCitiesByProvince(language!, item.provinceId);
      const zoom = computeZoomTransform(
        getPathBounds(item.boundsPath),
        javaViewBox,
      );
      const sizing = cityLabelSizing({
        screenPxPerMapUnit: pxPerUnit,
        zoomScale: zoom.scale,
        mapWidthPx: elementSize.width,
      });
      const toLabelUnits = (value: number) =>
        value / sizing.mapUnitsPerLabelUnit;
      const visible = visibleMapRect(javaViewBox, elementSize, zoom);

      const layout = layoutCityLabels(
        cities.map((city) => ({
          id: city.id,
          x: toLabelUnits(city.x),
          y: toLabelUnits(city.y),
          width: WIDTH,
        })),
        sizing.labelHeight,
        {
          left: toLabelUnits(visible.x),
          top: toLabelUnits(visible.y),
          right: toLabelUnits(visible.x + visible.width),
          bottom: toLabelUnits(visible.y + visible.height),
        },
      );

      for (const city of cities) {
        expect(layout.get(city.id)).not.toBeNull();
      }
    }
  });
});

describe("cityLabelSizing", () => {
  it("clamps oversized screen ratios on tight viewBoxes like Java map", () => {
    const sizing = cityLabelSizing({
      screenPxPerMapUnit: 3.5,
      zoomScale: 2.5,
      mapWidthPx: 880,
    });
    expect(sizing.isCompact).toBe(false);
    expect(sizing.labelHeight).toBe(FULL_LABEL_HEIGHT);
    expect(sizing.mapUnitsPerLabelUnit * 3.5 * 2.5).toBeCloseTo(
      MAX_LABEL_SCREEN_RATIO,
    );
  });

  it("enlarges and shortens labels on phone screens", () => {
    const sizing = cityLabelSizing({
      screenPxPerMapUnit: 0.3,
      zoomScale: 4,
      mapWidthPx: 300,
    });
    expect(sizing.isCompact).toBe(true);
    expect(sizing.labelHeight).toBe(COMPACT_LABEL_HEIGHT);
    expect(sizing.mapUnitsPerLabelUnit * 0.3 * 4).toBeCloseTo(0.9);
  });

  it("treats an unmeasured map as a wide screen", () => {
    const sizing = cityLabelSizing({
      screenPxPerMapUnit: 0,
      zoomScale: 2,
      mapWidthPx: 0,
    });
    expect(sizing).toEqual({
      mapUnitsPerLabelUnit: 0.5,
      isCompact: false,
      labelHeight: FULL_LABEL_HEIGHT,
    });
  });
});
