import { describe, expect, it } from "vitest";
import { resolveSidebarLanguage } from "@/lib/monument-sidebar";

describe("monument sidebar", () => {
  it("resolves active sidebar language from query parameter with safe fallback", () => {
    expect(resolveSidebarLanguage("jv", ["su", "jv"], "su")).toBe("jv");
    expect(resolveSidebarLanguage("su", ["su", "jv"], "jv")).toBe("su");
    expect(resolveSidebarLanguage("invalid", ["su", "jv"], "jv")).toBe("su");
    expect(resolveSidebarLanguage(null, ["jv"], "su")).toBe("jv");
    expect(resolveSidebarLanguage("su", ["jv"], "jv")).toBe("jv");
    expect(resolveSidebarLanguage(null, [], "su")).toBe("su");
  });
});
