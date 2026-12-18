import { and, eq, isNotNull } from "drizzle-orm";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import { formatRegion } from "@/lib/leaderboard";
import { db } from "./client";
import {
  getStreakDays,
  getTargetLanguages,
  type TargetLanguage,
} from "./learning";
import { signOptionalPhotoPaths } from "./profile-photo";
import { profiles } from "./schema";

export type PublicProfile = {
  id: string;
  nickname: string;
  region: string;
  nusaOutfit: LanguageCode;
  photoUrl: string | null;
  streakDays: number;
  targetLanguages: TargetLanguage[];
};

// Hanya data yang boleh dilihat Akun lain; email dan Teman Undangan tidak pernah ikut.
export async function findPublicProfile(
  accountId: string,
): Promise<PublicProfile | null> {
  const [profile] = await db
    .select({
      nickname: profiles.nickname,
      province: profiles.province,
      regency: profiles.regency,
      nusaOutfit: profiles.nusaOutfit,
      photoPath: profiles.photoPath,
    })
    .from(profiles)
    .where(and(eq(profiles.id, accountId), isNotNull(profiles.onboardedAt)));
  if (!profile) return null;

  const [photoUrlOf, streakDays, targetLanguages] = await Promise.all([
    signOptionalPhotoPaths([profile.photoPath]),
    getStreakDays(accountId),
    getTargetLanguages(accountId),
  ]);
  return {
    id: accountId,
    nickname: profile.nickname,
    region: formatRegion(profile.regency, profile.province),
    nusaOutfit: languageCodeSchema.parse(profile.nusaOutfit),
    photoUrl: photoUrlOf(profile.photoPath),
    streakDays,
    targetLanguages,
  };
}
