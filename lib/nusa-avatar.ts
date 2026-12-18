import { z } from "zod";

/** Ekspresi Nusa yang bisa dipilih sebagai avatar, urut seperti lembar gambar aslinya. */
export const NUSA_EXPRESSIONS = [
  "senyum",
  "gembira",
  "tertawa",
  "melet",
  "percaya-diri",
  "malu",
  "penasaran",
  "berpikir",
  "kaget",
  "mengantuk",
  "kesal",
  "sedih",
] as const;

export type NusaExpression = (typeof NUSA_EXPRESSIONS)[number];

export const nusaExpressionSchema = z.enum(NUSA_EXPRESSIONS);

/** Gambar profil Akun sendiri: URL yang tampil, dan ekspresi yang dipakai bila memilih Avatar Ekspresi. */
export type ProfilePicture = {
  url: string | null;
  expression: NusaExpression | null;
};

// Lembar ekspresi baru ada untuk busana Jawa; busana lain ditambahkan ke sini saat gambarnya tiba.
const OUTFITS_WITH_EXPRESSIONS: ReadonlySet<string> = new Set(["jv"]);

export function hasExpressionAvatars(outfit: string): boolean {
  return OUTFITS_WITH_EXPRESSIONS.has(outfit);
}

export function getExpressionAvatarSrc(
  outfit: string,
  expression: NusaExpression,
): string {
  return `/nusa/avatars/${outfit}/${expression}.webp`;
}

/** Gambar Avatar Ekspresi tersimpan; null bila belum dipilih, tidak dikenal, atau busananya belum punya gambar ekspresi. */
export function findExpressionAvatarSrc(
  outfit: string,
  storedExpression: string | null,
): string | null {
  const expression = nusaExpressionSchema.safeParse(storedExpression);
  if (!expression.success || !hasExpressionAvatars(outfit)) return null;
  return getExpressionAvatarSrc(outfit, expression.data);
}
