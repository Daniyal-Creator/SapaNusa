import { describe, expect, it } from "vitest";
import { findActiveNavHref, isPublicProfilePath } from "@/lib/active-nav";

const HREFS = ["/belajar", "/main", "/main/teman", "/profil"];

describe("findActiveNavHref", () => {
  it("picks the longest matching item, so Teman wins over Main", () => {
    expect(findActiveNavHref("/main/teman", HREFS)).toBe("/main/teman");
    expect(findActiveNavHref("/main/adu-kosakata", HREFS)).toBe("/main");
  });

  it("marks the profile item on a Profil Publik", () => {
    expect(findActiveNavHref("/profil/abc", HREFS)).toBe("/profil");
  });

  it("marks nothing outside the navigation", () => {
    expect(findActiveNavHref("/onboarding", HREFS)).toBeNull();
  });
});

describe("isPublicProfilePath", () => {
  it("is true only for another Akun's profile", () => {
    expect(isPublicProfilePath("/profil/abc")).toBe(true);
    expect(isPublicProfilePath("/profil")).toBe(false);
    expect(isPublicProfilePath("/peringkat")).toBe(false);
  });
});
