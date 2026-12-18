import { and, eq, isNotNull } from "drizzle-orm";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import { formatRegion } from "@/lib/leaderboard";
import { db } from "./client";
import {
  getStreakDays,
  getTargetLanguages,
  type TargetLanguage,
} from "./learning";
import { resolveProfilePictures } from "./profile-photo";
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
      avatarExpression: profiles.avatarExpression,
    })
    .from(profiles)
    .where(and(eq(profiles.id, accountId), isNotNull(profiles.onboardedAt)));
  if (!profile) return null;

  const [pictureUrlOf, streakDays, targetLanguages] = await Promise.all([
    resolveProfilePictures([profile]),
    getStreakDays(accountId),
    getTargetLanguages(accountId),
  ]);
  return {
    id: accountId,
    nickname: profile.nickname,
    region: formatRegion(profile.regency, profile.province),
    nusaOutfit: languageCodeSchema.parse(profile.nusaOutfit),
    photoUrl: pictureUrlOf(profile),
    streakDays,
    targetLanguages,
  };
}
