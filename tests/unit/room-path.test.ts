import { describe, expect, it } from "vitest";
import { findRoomPath, soloPracticePath } from "@/lib/game/room";

describe("findRoomPath", () => {
  it("accepts the address of an Adu Kosakata or Ruang Peran Room", () => {
    expect(findRoomPath("/main/adu-kosakata/JWA4K2")).toBe(
      "/main/adu-kosakata/JWA4K2",
    );
    expect(findRoomPath("/main/ruang-peran/JWA4K2")).toBe(
      "/main/ruang-peran/JWA4K2",
    );
  });

  it("rejects other addresses so the cookie cannot redirect elsewhere", () => {
    expect(findRoomPath(undefined)).toBeNull();
    expect(findRoomPath("/main/ruang-peran/solo")).toBeNull();
    expect(findRoomPath("/main/ruang-peran/JWA4K2/laporan")).toBeNull();
    expect(
      findRoomPath("https://contoh.com/main/adu-kosakata/JWA4K2"),
    ).toBeNull();
    expect(findRoomPath("//contoh.com/main/adu-kosakata/JWA4K2")).toBeNull();
  });
});

describe("soloPracticePath", () => {
  it("opens Latihan Bicara AI for the chosen language", () => {
    expect(soloPracticePath("su")).toBe("/latihan-ai?bahasa=su");
  });
});
