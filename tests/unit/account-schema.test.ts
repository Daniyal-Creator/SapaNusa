import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  isPasswordLongEnough,
  MIN_PASSWORD_LENGTH,
  nicknameSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validators/account";

function fieldErrorsOf(result: ReturnType<typeof signUpSchema.safeParse>) {
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe("signUpSchema", () => {
  it("accepts a nickname, an email, and an 8-character password", () => {
    expect(
      signUpSchema.safeParse({
        nickname: "  Arya ",
        email: "arya@email.com",
        password: "12345678",
      }),
    ).toMatchObject({ success: true, data: { nickname: "Arya" } });
  });

  it("reports every invalid field on its own", () => {
    const errors = fieldErrorsOf(
      signUpSchema.safeParse({
        nickname: "A",
        email: "bukan-email",
        password: "1234567",
      }),
    );
    expect(Object.keys(errors).sort()).toEqual([
      "email",
      "nickname",
      "password",
    ]);
  });

  it("rejects a nickname longer than 20 characters", () => {
    expect(
      signUpSchema.safeParse({
        nickname: "A".repeat(21),
        email: "arya@email.com",
        password: "12345678",
      }).success,
    ).toBe(false);
  });
});

describe("nicknameSchema", () => {
  it("trims the nickname", () => {
    expect(nicknameSchema.parse("  Sekar  ")).toBe("Sekar");
  });

  it("accepts exactly 2 and 20 characters", () => {
    expect(nicknameSchema.safeParse("Ab").success).toBe(true);
    expect(nicknameSchema.safeParse("A".repeat(20)).success).toBe(true);
  });

  it("rejects 1 or 21 characters", () => {
    expect(nicknameSchema.safeParse("A").success).toBe(false);
    expect(nicknameSchema.safeParse("A".repeat(21)).success).toBe(false);
  });

  it("counts length after trimming", () => {
    expect(nicknameSchema.safeParse("  A  ").success).toBe(false);
  });
});

describe("signInSchema", () => {
  it("requires a password but not its length", () => {
    expect(
      signInSchema.safeParse({ email: "arya@email.com", password: "x" })
        .success,
    ).toBe(true);
    expect(
      signInSchema.safeParse({ email: "arya@email.com", password: "" }).success,
    ).toBe(false);
  });
});

describe("isPasswordLongEnough", () => {
  it("ticks the sign-up rule exactly at the minimum the server accepts", () => {
    expect(isPasswordLongEnough(MIN_PASSWORD_LENGTH - 1)).toBe(false);
    expect(isPasswordLongEnough(MIN_PASSWORD_LENGTH)).toBe(true);
  });

  it("matches the sign-up schema for the same length", () => {
    const password = "a".repeat(MIN_PASSWORD_LENGTH);
    expect(
      signUpSchema.safeParse({
        nickname: "Arya",
        email: "arya@email.com",
        password,
      }).success,
    ).toBe(isPasswordLongEnough(password.length));
  });
});
