import { describe, expect, it } from "vitest";
import { findExpressionAvatarSrc } from "@/lib/nusa-avatar";

describe("findExpressionAvatarSrc", () => {
  it("memberi gambar ekspresi sesuai busana", () => {
    expect(findExpressionAvatarSrc("jv", "malu")).toBe(
      "/nusa/avatars/jv/malu.webp",
    );
  });

  it("kosong bila belum memilih ekspresi", () => {
    expect(findExpressionAvatarSrc("jv", null)).toBeNull();
  });

  it("kosong untuk ekspresi yang tidak dikenal", () => {
    expect(findExpressionAvatarSrc("jv", "../rahasia")).toBeNull();
  });

  it("kosong bila busana belum punya gambar ekspresi", () => {
    expect(findExpressionAvatarSrc("su", "malu")).toBeNull();
  });
});
