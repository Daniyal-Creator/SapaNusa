import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;
const MIN_NICKNAME_LENGTH = 2;
const MAX_NICKNAME_LENGTH = 20;

// Dipakai centang syarat sandi di form Daftar, supaya batasnya sama dengan validasi server.
export function isPasswordLongEnough(passwordLength: number): boolean {
  return passwordLength >= MIN_PASSWORD_LENGTH;
}

const emailSchema = z.email({
  error: "Masukkan email yang valid, misalnya nama@email.com.",
});

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { error: "Kata sandi wajib diisi." }),
});

// Dipakai form Daftar dan onboarding Akun Google, agar aturan nama tidak pernah berbeda.
export const nicknameSchema = z
  .string()
  .trim()
  .min(MIN_NICKNAME_LENGTH, {
    error: `Nama panggilan minimal ${MIN_NICKNAME_LENGTH} huruf.`,
  })
  .max(MAX_NICKNAME_LENGTH, {
    error: `Nama panggilan maksimal ${MAX_NICKNAME_LENGTH} huruf.`,
  });

export const signUpSchema = z.object({
  nickname: nicknameSchema,
  email: emailSchema,
  password: z.string().min(MIN_PASSWORD_LENGTH, {
    error: `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`,
  }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type AccountField = keyof SignUpInput;
