import { describe, expect, it } from "vitest";
import { findLearningSwitch } from "@/lib/learning-switch";

describe("findLearningSwitch", () => {
  it("mengenali pergantian mode", () => {
    expect(
      findLearningSwitch(
        { languageCode: "su", mode: "kosakata" },
        { languageCode: "su", mode: "aksara" },
      ),
    ).toBe("mode");
  });

  it("mendahulukan bahasa saat bahasa dan mode berganti bersamaan", () => {
    expect(
      findLearningSwitch(
        { languageCode: "su", mode: "aksara" },
        { languageCode: "jv", mode: "kosakata" },
      ),
    ).toBe("language");
  });

  it("mengenali pergantian bahasa di halaman tanpa mode", () => {
    expect(
      findLearningSwitch({ languageCode: "su" }, { languageCode: "jv" }),
    ).toBe("language");
  });

  it("tidak melaporkan apa pun bila pilihannya sama", () => {
    expect(
      findLearningSwitch(
        { languageCode: "su", mode: "aksara" },
        { languageCode: "su", mode: "aksara" },
      ),
    ).toBeNull();
  });
});
