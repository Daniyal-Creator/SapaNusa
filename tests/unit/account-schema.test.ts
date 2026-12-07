import { describe, expect, it } from "vitest";
import { z } from "zod";
import { signInSchema, signUpSchema } from "@/lib/validators/account";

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
