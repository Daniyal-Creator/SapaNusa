import { describe, expect, it } from "vitest";
import { getProfileTabHref, parseProfileTab } from "@/lib/profile-tabs";

describe("profile tabs", () => {
  it("parses valid tabs and falls back to ringkasan", () => {
    expect(parseProfileTab(undefined)).toBe("ringkasan");
    expect(parseProfileTab("")).toBe("ringkasan");
    expect(parseProfileTab("tidak-ada")).toBe("ringkasan");
    expect(parseProfileTab("ringkasan")).toBe("ringkasan");
    expect(parseProfileTab("nusa")).toBe("nusa");
    expect(parseProfileTab("pengaturan")).toBe("pengaturan");
    expect(parseProfileTab(["nusa", "pengaturan"])).toBe("nusa");
    expect(parseProfileTab(["tidak-ada"])).toBe("ringkasan");
  });

  it("builds clean URLs for each profile tab", () => {
    expect(getProfileTabHref("ringkasan")).toBe("/profil");
    expect(getProfileTabHref("nusa")).toBe("/profil?tab=nusa");
    expect(getProfileTabHref("pengaturan")).toBe("/profil?tab=pengaturan");
  });
});
