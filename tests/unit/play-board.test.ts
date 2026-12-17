import { describe, expect, it } from "vitest";
import {
  boardKeySchema,
  parseFriendsTab,
  pickLanguageGroup,
} from "@/lib/play-board";

describe("boardKeySchema", () => {
  it("accepts Papan Global and Grup Bahasa keys", () => {
    expect(boardKeySchema.safeParse("global").success).toBe(true);
    expect(boardKeySchema.safeParse("jv").success).toBe(true);
  });

  it("rejects languages without a Room game", () => {
    expect(boardKeySchema.safeParse("bali").success).toBe(false);
  });
});

describe("parseFriendsTab", () => {
  it("falls back to the Teman tab", () => {
    expect(parseFriendsTab("grup")).toBe("grup");
    expect(parseFriendsTab(["global"])).toBe("global");
    expect(parseFriendsTab("lain")).toBe("teman");
    expect(parseFriendsTab(undefined)).toBe("teman");
  });
});

describe("pickLanguageGroup", () => {
  it("opens the requested Grup Bahasa", () => {
    expect(pickLanguageGroup("su", ["jv"])).toBe("su");
  });

  it("opens the first group the Akun belongs to by default", () => {
    expect(pickLanguageGroup(undefined, ["su"])).toBe("su");
  });

  it("opens the first Grup Bahasa when the Akun belongs to none", () => {
    expect(pickLanguageGroup("bali", [])).toBe("jv");
  });
});
