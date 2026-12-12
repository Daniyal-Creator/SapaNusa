import { z } from "zod";

// Metadata pengguna dari Supabase bertipe bebas, jadi nama dibaca lewat Zod.
// nickname berasal dari form Daftar; given_name dan full_name dari Google.
const userNameSchema = z.object({
  nickname: z.string().min(1).optional(),
  given_name: z.string().min(1).optional(),
  full_name: z.string().min(1).optional(),
});

export function readUserName(metadata: unknown): string {
  const parsed = userNameSchema.safeParse(metadata);
  if (!parsed.success) return "";
  const { nickname, given_name, full_name } = parsed.data;
  return nickname ?? given_name ?? full_name?.trim().split(/\s+/)[0] ?? "";
}
