import { describe, expect, it } from "vitest";
import { hasGoogleSignInMethod } from "@/lib/sign-in-methods";

describe("hasGoogleSignInMethod", () => {
  it("is true when Google is one of the account's sign-in methods", () => {
    expect(hasGoogleSignInMethod({ providers: ["email", "google"] })).toBe(
      true,
    );
  });

  it("is false for an email-only account", () => {
    expect(hasGoogleSignInMethod({ providers: ["email"] })).toBe(false);
  });

  it("is false when no sign-in methods are recorded", () => {
    expect(hasGoogleSignInMethod({})).toBe(false);
    expect(hasGoogleSignInMethod(undefined)).toBe(false);
  });

  it("is false for malformed metadata", () => {
    expect(hasGoogleSignInMethod({ providers: "google" })).toBe(false);
    expect(hasGoogleSignInMethod("google")).toBe(false);
  });
});
