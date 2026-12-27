import { describe, expect, it } from "vitest";
import { getScrollNusaPlacement } from "@/lib/scroll-nusa-placement";

describe("getScrollNusaPlacement", () => {
  it("menyembunyikan Nusa di halaman fokus", () => {
    expect(getScrollNusaPlacement("/belajar/unit-1/pelajaran-2")).toBe(
      "hidden",
    );
    expect(getScrollNusaPlacement("/main/adu-kosakata/ABC123")).toBe("hidden");
    expect(getScrollNusaPlacement("/coba-adu-kosakata")).toBe("hidden");
    expect(getScrollNusaPlacement("/main/ruang-peran/ABC123")).toBe("hidden");
    expect(getScrollNusaPlacement("/main/ruang-peran/solo")).toBe("hidden");
    expect(getScrollNusaPlacement("/latihan-ai")).toBe("hidden");
  });

  it("menyembunyikan Nusa di halaman yang sudah punya Nusa pemandu", () => {
    expect(getScrollNusaPlacement("/onboarding")).toBe("hidden");
    expect(getScrollNusaPlacement("/kebijakan-privasi")).toBe("hidden");
    expect(getScrollNusaPlacement("/undangan/6QH8PRVX")).toBe("hidden");
  });

  it("menaikkan Nusa di atas bar bawah dashboard dan laporan", () => {
    expect(getScrollNusaPlacement("/belajar")).toBe("above-bottom-bar");
    expect(getScrollNusaPlacement("/main")).toBe("above-bottom-bar");
    expect(getScrollNusaPlacement("/profil")).toBe("above-bottom-bar");
    expect(getScrollNusaPlacement("/main/ruang-peran/ABC123/laporan")).toBe(
      "above-bottom-bar",
    );
  });

  it("memakai posisi biasa di halaman lain", () => {
    expect(getScrollNusaPlacement("/")).toBe("default");
    expect(getScrollNusaPlacement("/daftar")).toBe("default");
    expect(getScrollNusaPlacement("/main/ruang-peran")).toBe("default");
  });
});
