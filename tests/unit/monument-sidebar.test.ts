import { describe, expect, it } from "vitest";
import {
  DEFAULT_SIDEBAR_MONUMENT,
  getSidebarMonument,
  resolveSidebarLanguage,
  resolveSidebarMonument,
} from "@/lib/monument-sidebar";

describe("monument sidebar", () => {
  it("resolves active sidebar language from query parameter with safe fallback", () => {
    expect(resolveSidebarLanguage("jv", ["su", "jv"], "su")).toBe("jv");
    expect(resolveSidebarLanguage("su", ["su", "jv"], "jv")).toBe("su");
    expect(resolveSidebarLanguage("invalid", ["su", "jv"], "jv")).toBe("jv");
    expect(resolveSidebarLanguage(null, ["jv"], "su")).toBe("jv");
    expect(resolveSidebarLanguage("su", ["jv"], "jv")).toBe("jv");
    expect(resolveSidebarLanguage(null, [], "su")).toBe("su");
  });

  it("falls back to the Bahasa Aktif when it is still a Bahasa Target", () => {
    expect(resolveSidebarLanguage(null, ["su", "jv"], "jv")).toBe("jv");
    expect(resolveSidebarMonument(null, ["su", "jv"], "jv")).toBe("tugu-jogja");
  });

  it("maps Jawa and Sunda to regional monuments and defaults other languages to Monas", () => {
    expect(getSidebarMonument("jv")).toBe("tugu-jogja");
    expect(getSidebarMonument("su")).toBe("tugu-kujang");
    expect(getSidebarMonument("ban")).toBe("monas");
    expect(getSidebarMonument("min")).toBe("monas");
    expect(getSidebarMonument(null)).toBe(DEFAULT_SIDEBAR_MONUMENT);
    expect(getSidebarMonument(undefined)).toBe(DEFAULT_SIDEBAR_MONUMENT);
  });

  it("resolves Monas when active language is outside Jawa/Sunda or while loading", () => {
    expect(resolveSidebarMonument("jv", ["jv", "su"], "su")).toBe("tugu-jogja");
    expect(resolveSidebarMonument("su", ["jv", "su"], "jv")).toBe(
      "tugu-kujang",
    );
    expect(resolveSidebarMonument("ban", ["jv", "ban"], "jv")).toBe("monas");
    expect(resolveSidebarMonument(null, ["min"], "jv")).toBe("monas");
    expect(resolveSidebarMonument(null, [], null)).toBe("monas");
    expect(resolveSidebarMonument("invalid", ["jv"], null)).toBe("tugu-jogja");
  });
});
