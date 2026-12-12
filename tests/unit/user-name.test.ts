import { describe, expect, it } from "vitest";
import { readUserName } from "@/lib/user-name";

describe("readUserName", () => {
  it("prefers the nickname chosen at sign-up", () => {
    expect(readUserName({ nickname: "Sekar", given_name: "Sekar Ayu" })).toBe(
      "Sekar",
    );
  });

  it("uses the Google given name when there is no nickname", () => {
    expect(
      readUserName({ given_name: "Muhammad", full_name: "Muhammad Daniyal" }),
    ).toBe("Muhammad");
  });

  it("falls back to the first word of the full name", () => {
    expect(readUserName({ full_name: "Rina Wulandari" })).toBe("Rina");
  });

  it("ignores spaces around the full name", () => {
    expect(readUserName({ full_name: "  Rina Wulandari" })).toBe("Rina");
  });

  it("is empty when no name is present or the metadata is malformed", () => {
    expect(readUserName({})).toBe("");
    expect(readUserName({ given_name: 7 })).toBe("");
    expect(readUserName(null)).toBe("");
  });
});
