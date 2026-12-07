import { describe, expect, it } from "vitest";
import {
  generateRoomCode,
  isValidRoomCode,
  normalizeRoomCode,
  ROOM_CODE_ALPHABET,
} from "@/lib/game/room-code";

describe("generateRoomCode", () => {
  it("builds six characters from the safe alphabet", () => {
    const code = generateRoomCode(Math.random);
    expect(code).toHaveLength(6);
    expect(isValidRoomCode(code)).toBe(true);
  });

  it("covers both ends of the alphabet", () => {
    expect(generateRoomCode(() => 0)).toBe("AAAAAA");
    expect(generateRoomCode(() => 0.9999)).toBe("999999");
  });

  it("never uses look-alike characters", () => {
    expect(ROOM_CODE_ALPHABET).not.toMatch(/[01OI]/);
  });
});

describe("isValidRoomCode", () => {
  it.each(["JWA4K2", "ABC234"])("accepts %s", (code) => {
    expect(isValidRoomCode(code)).toBe(true);
  });

  it.each([
    ["too short", "JWA4K"],
    ["too long", "JWA4K22"],
    ["lowercase", "jwa4k2"],
    ["zero", "JWA0K2"],
    ["letter O", "JWAOK2"],
    ["one", "JWA1K2"],
    ["letter I", "JWAIK2"],
  ])("rejects a code that is %s", (_reason, code) => {
    expect(isValidRoomCode(code)).toBe(false);
  });
});

describe("normalizeRoomCode", () => {
  it("uppercases and drops spaces typed by the player", () => {
    expect(normalizeRoomCode(" jwa 4k2 ")).toBe("JWA4K2");
  });
});
