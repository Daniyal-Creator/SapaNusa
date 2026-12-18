import { describe, expect, it } from "vitest";
import {
  buildDemoPlayedCookie,
  DEMO_PLAYED_COOKIE,
} from "@/lib/demo-duel-lock";

describe("buildDemoPlayedCookie", () => {
  it("membuat cookie sesi tanpa masa berlaku", () => {
    const cookie = buildDemoPlayedCookie();
    expect(cookie.startsWith(`${DEMO_PLAYED_COOKIE}=`)).toBe(true);
    expect(cookie).not.toMatch(/expires|max-age/i);
  });
});
