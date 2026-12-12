import { describe, expect, it } from "vitest";
import { readGoogleCallback } from "@/lib/google-callback";

function callbackParams(query: string) {
  return new URLSearchParams(query);
}

describe("readGoogleCallback", () => {
  it("asks to exchange the code when Google returns one", () => {
    expect(readGoogleCallback(callbackParams("code=abc123"))).toEqual({
      kind: "exchange-code",
      code: "abc123",
    });
  });

  it("treats access_denied as the user cancelling", () => {
    expect(
      readGoogleCallback(
        callbackParams(
          "error=access_denied&error_description=The+user+denied+access",
        ),
      ),
    ).toEqual({ kind: "cancelled" });
  });

  it("fails on any other error from Google or Supabase", () => {
    expect(
      readGoogleCallback(callbackParams("error=server_error&code=abc123")),
    ).toEqual({ kind: "failed" });
  });

  it("fails when nothing comes back", () => {
    expect(readGoogleCallback(callbackParams(""))).toEqual({ kind: "failed" });
  });
});
