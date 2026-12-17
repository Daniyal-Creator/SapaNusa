import { eq, inArray, sql } from "drizzle-orm";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import { db } from "./client";
import { signOptionalPhotoPaths } from "./profile-photo";
import { profiles, userLanguages } from "./schema";

/** Wajah Akun di halaman Undangan dan daftar Teman Undangan: cukup untuk ProfileAvatar dan namanya. */
export type ProfileCard = {
  nickname: string;
  nusaOutfit: LanguageCode;
  photoUrl: string | null;
};

export const profileCardColumns = {
  nickname: profiles.nickname,
  nusaOutfit: profiles.nusaOutfit,
  photoPath: profiles.photoPath,
};

type ProfileCardRow = {
  nickname: string;
  nusaOutfit: string;
  photoPath: string | null;
};

export function toProfileCard(
  { nickname, nusaOutfit, photoPath }: ProfileCardRow,
  photoUrlOf: (path: string | null) => string | null,
): ProfileCard {
  return {
    nickname,
    nusaOutfit: languageCodeSchema.parse(nusaOutfit),
    photoUrl: photoUrlOf(photoPath),
  };
}

/** Akun lain di daftar Teman, Permintaan Pertemanan, dan Kartu Ajakan. */
export type PlayerCard = ProfileCard & {
  id: string;
  /** XP satu bahasa tertinggi; Lencana tertinggi dihitung dari sini. */
  topLanguageXp: number;
};

/** Kartu Akun dalam urutan id yang diminta; id yang tidak ditemukan dilewati. */
export async function loadPlayerCards(ids: string[]): Promise<PlayerCard[]> {
  if (ids.length === 0) return [];
  const rows = await db
    .select({
      id: profiles.id,
      ...profileCardColumns,
      topLanguageXp:
        sql`coalesce(max(${userLanguages.xp}) filter (where ${userLanguages.role} = 'learning'), 0)`.mapWith(
          Number,
        ),
    })
    .from(profiles)
    .leftJoin(userLanguages, eq(userLanguages.userId, profiles.id))
    .where(inArray(profiles.id, ids))
    .groupBy(profiles.id);
  const photoUrlOf = await signOptionalPhotoPaths(
    rows.map(({ photoPath }) => photoPath),
  );
  const cardOf = new Map(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        topLanguageXp: row.topLanguageXp,
        ...toProfileCard(row, photoUrlOf),
      },
    ]),
  );
  return ids.flatMap((id) => cardOf.get(id) ?? []);
}
