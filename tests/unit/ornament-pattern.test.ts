import { describe, expect, it } from "vitest";
import { radialRays, spreadEvenly } from "@/lib/ornament-pattern";

describe("spreadEvenly", () => {
  it("menaruh titik tengah motif rata di sepanjang rentang", () => {
    expect(spreadEvenly(0, 100, 4)).toEqual([12.5, 37.5, 62.5, 87.5]);
  });

  it("mengembalikan daftar kosong bila jumlah motif nol", () => {
    expect(spreadEvenly(0, 100, 0)).toEqual([]);
  });
});

describe("radialRays", () => {
  it("memulai sinar pertama tepat ke arah atas", () => {
    const [firstRay] = radialRays(50, 50, 10, 20, 4);
    expect(firstRay).toEqual({ x1: 50, y1: 40, x2: 50, y2: 30 });
  });

  it("membagi sinar rata mengelilingi pusat", () => {
    const rays = radialRays(0, 0, 1, 2, 4);
    expect(rays.map(({ x2, y2 }) => [x2, y2])).toEqual([
      [0, -2],
      [2, 0],
      [0, 2],
      [-2, 0],
    ]);
  });

  it("mengembalikan daftar kosong bila jumlah sinar nol", () => {
    expect(radialRays(0, 0, 1, 2, 0)).toEqual([]);
  });
});
