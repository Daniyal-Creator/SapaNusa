import { describe, expect, it } from "vitest";
import {
  easeTowards,
  getPoseForScroll,
  getScrollProgress,
  getScrollYForThumb,
} from "@/lib/scroll-mascot";

describe("getScrollProgress", () => {
  it("bernilai 0 di atas dan 1 di bawah halaman", () => {
    expect(getScrollProgress(0, 3000, 1000)).toBe(0);
    expect(getScrollProgress(2000, 3000, 1000)).toBe(1);
    expect(getScrollProgress(500, 3000, 1000)).toBe(0.25);
  });

  it("dibatasi antara 0 dan 1 saat scroll memantul", () => {
    expect(getScrollProgress(-40, 3000, 1000)).toBe(0);
    expect(getScrollProgress(2100, 3000, 1000)).toBe(1);
  });

  it("bernilai 0 bila halaman tidak bisa di-scroll", () => {
    expect(getScrollProgress(0, 800, 1000)).toBe(0);
  });
});

describe("getPoseForScroll", () => {
  it("jatuh saat scroll ke bawah dan memanjat saat scroll ke atas", () => {
    expect(getPoseForScroll(100, 160)).toBe("falling");
    expect(getPoseForScroll(160, 100)).toBe("climbing");
  });

  it("mengabaikan geseran yang sangat kecil", () => {
    expect(getPoseForScroll(100, 101)).toBeNull();
  });
});

describe("easeTowards", () => {
  it("bergerak sebagian jarak menuju target", () => {
    expect(easeTowards(0, 1, 0.2)).toBeCloseTo(0.2);
  });

  it("langsung sampai bila jaraknya sudah sangat dekat", () => {
    expect(easeTowards(0.9999, 1, 0.2)).toBe(1);
  });
});

describe("getScrollYForThumb", () => {
  // Rel setinggi 600px mulai dari y=100, Nusa setinggi 100px, jadi jarak tempuhnya 500px.
  it("memetakan posisi Nusa di rel ke posisi scroll", () => {
    expect(getScrollYForThumb(100, 100, 600, 100, 4000)).toBe(0);
    expect(getScrollYForThumb(350, 100, 600, 100, 4000)).toBe(2000);
    expect(getScrollYForThumb(600, 100, 600, 100, 4000)).toBe(4000);
  });

  it("dibatasi di ujung rel saat Nusa ditarik keluar rel", () => {
    expect(getScrollYForThumb(20, 100, 600, 100, 4000)).toBe(0);
    expect(getScrollYForThumb(900, 100, 600, 100, 4000)).toBe(4000);
  });

  it("bernilai 0 bila rel terlalu pendek atau halaman tidak bisa di-scroll", () => {
    expect(getScrollYForThumb(300, 100, 80, 100, 4000)).toBe(0);
    expect(getScrollYForThumb(300, 100, 600, 100, 0)).toBe(0);
  });
});
