import { describe, expect, it } from "vitest";
import { endWithSentencePunctuation } from "@/lib/speech/speech-text";

describe("endWithSentencePunctuation", () => {
  it("closes a bare word or phrase with a full stop", () => {
    expect(endWithSentencePunctuation("Adhi")).toBe("Adhi.");
    expect(endWithSentencePunctuation("Iki bapakku")).toBe("Iki bapakku.");
  });

  it("keeps text that already ends a sentence", () => {
    expect(endWithSentencePunctuation("Kumaha damang?")).toBe("Kumaha damang?");
    expect(endWithSentencePunctuation("Sugeng enjing!")).toBe("Sugeng enjing!");
    expect(endWithSentencePunctuation("Nami abdi Sari.")).toBe(
      "Nami abdi Sari.",
    );
  });

  it("ignores trailing spaces when checking the ending", () => {
    expect(endWithSentencePunctuation("Biyung  ")).toBe("Biyung.");
  });
});
