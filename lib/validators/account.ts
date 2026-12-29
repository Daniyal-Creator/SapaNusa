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

// Dipakai pesan langsung di bawah isian ulang sandi, supaya hasilnya sama dengan validasi server.
export function doPasswordsMatch(
  password: string,
  confirmPassword: string,
): boolean {
  return password === confirmPassword;
}

function hasTypedConfirmation(value: unknown): boolean {
  return (
    typeof value === "object" &&
    value !== null &&
    "password" in value &&
    "confirmPassword" in value &&
    typeof value.password === "string" &&
    typeof value.confirmPassword === "string" &&
    value.confirmPassword.length > 0
  );
}

// Sandi diketik dua kali supaya salah ketik ketahuan sebelum akun dibuat (belum ada fitur lupa sandi).
export const signUpSchema = z
  .object({
    nickname: nicknameSchema,
    email: emailSchema,
    password: z.string().min(MIN_PASSWORD_LENGTH, {
      error: `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`,
    }),
    confirmPassword: z.string().min(1, { error: "Ketik ulang sandimu dulu." }),
  })
  .refine(
    ({ password, confirmPassword }) =>
      doPasswordsMatch(password, confirmPassword),
    {
      path: ["confirmPassword"],
      error: "Sandinya belum sama. Coba ketik ulang, ya.",
      // Tetap dicek walau isian lain masih salah, supaya semua kesalahan muncul sekaligus.
      // Isian ulang yang masih kosong cukup diberi pesan "ketik ulang" saja.
      when: ({ value }) => hasTypedConfirmation(value),
    },
  );

export type SignUpInput = z.infer<typeof signUpSchema>;
export type AccountField = keyof SignUpInput;
