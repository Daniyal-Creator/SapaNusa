import { describe, expect, it } from "vitest";
import { SPOKEN_LANGUAGE_GROUPS } from "@/lib/spoken-language-groups";
import { SPOKEN_LANGUAGE_NAMES } from "@/lib/validators/onboarding";

describe("SPOKEN_LANGUAGE_GROUPS", () => {
  it("puts every spoken language in exactly one island", () => {
    const grouped = SPOKEN_LANGUAGE_GROUPS.flatMap(({ codes }) => codes);
    expect([...grouped].sort()).toEqual(
      Object.keys(SPOKEN_LANGUAGE_NAMES).sort(),
    );
  });
});
