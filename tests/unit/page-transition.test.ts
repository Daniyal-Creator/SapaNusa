import { describe, expect, it } from "vitest";
import {
  findDestinationName,
  findLoaderDestination,
  type LinkClick,
} from "@/lib/page-transition";
import { UI_TEXT } from "@/lib/ui-text";

const ORIGIN = "https://sapanusa.test";
const LANDING_URL = new URL(`${ORIGIN}/`);

function click(overrides: Partial<LinkClick> = {}): LinkClick {
  return {
    href: `${ORIGIN}/daftar`,
    target: "",
    hasDownload: false,
    button: 0,
    hasModifierKey: false,
    ...overrides,
  };
}

describe("findDestinationName", () => {
  it("names landing and register pages", () => {
    expect(findDestinationName("/")).toBe(
      UI_TEXT.pageTransition.pageNames.home,
    );
    expect(findDestinationName("/daftar?bahasa=su")).toBe(
      UI_TEXT.auth.signUpTab,
    );
    expect(findDestinationName("/masuk/google")).toBe(UI_TEXT.auth.signInTab);
    expect(findDestinationName("/onboarding")).toBe(
      UI_TEXT.onboarding.pageTitle,
    );
  });

  it("names the privacy page", () => {
    expect(findDestinationName("/kebijakan-privasi")).toBe(
      UI_TEXT.privacy.pageTitle,
    );
  });

  it("names lessons as Belajar", () => {
    expect(findDestinationName("/belajar/su-1/su-1-1")).toBe(UI_TEXT.nav.learn);
  });

  it("falls back to the next page for unknown paths", () => {
    expect(findDestinationName("/katalog")).toBe(
      UI_TEXT.pageTransition.pageNames.next,
    );
  });
});

describe("findLoaderDestination", () => {
  it("returns the destination for a plain click from the landing page", () => {
    expect(findLoaderDestination(click(), LANDING_URL)).toBe("/daftar");
  });

  it("keeps the query so the destination is complete", () => {
    expect(
      findLoaderDestination(
        click({ href: `${ORIGIN}/daftar?bahasa=jv` }),
        LANDING_URL,
      ),
    ).toBe("/daftar?bahasa=jv");
  });

  it("ignores section jumps on the same page", () => {
    expect(
      findLoaderDestination(click({ href: `${ORIGIN}/#peta` }), LANDING_URL),
    ).toBeNull();
  });

  it("ignores new tabs, downloads, modifier keys, and other sites", () => {
    expect(
      findLoaderDestination(click({ target: "_blank" }), LANDING_URL),
    ).toBeNull();
    expect(
      findLoaderDestination(click({ hasDownload: true }), LANDING_URL),
    ).toBeNull();
    expect(
      findLoaderDestination(click({ hasModifierKey: true }), LANDING_URL),
    ).toBeNull();
    expect(findLoaderDestination(click({ button: 1 }), LANDING_URL)).toBeNull();
    expect(
      findLoaderDestination(
        click({ href: "https://github.com/sapanusa" }),
        LANDING_URL,
      ),
    ).toBeNull();
  });

  it("shows when the demo duel sends a visitor to sign up", () => {
    expect(
      findLoaderDestination(
        click({ href: `${ORIGIN}/daftar?bahasa=bew` }),
        new URL(`${ORIGIN}/coba-adu-kosakata`),
      ),
    ).toBe("/daftar?bahasa=bew");
  });

  it("stays off outside the landing and register pages", () => {
    expect(
      findLoaderDestination(
        click({ href: `${ORIGIN}/main` }),
        new URL(`${ORIGIN}/belajar`),
      ),
    ).toBeNull();
  });
});
