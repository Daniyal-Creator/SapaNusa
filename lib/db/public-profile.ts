import { and, eq, isNotNull } from "drizzle-orm";
import {
  getPassedUnitTests,
  type PassedUnitTest,
} from "@/lib/achievement/achievements";
import { AKSARA_SCRIPTS } from "@/lib/aksara/curriculum";
import { buildAksaraUnits } from "@/lib/aksara/units";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import { formatRegion } from "@/lib/leaderboard";
import { db } from "./client";
import { listFriends } from "./friends";
import {
  buildVocabularyUnits,
  getStreakDays,
  getTargetLanguages,
  type TargetLanguage,
} from "./learning";
import type { PlayerCard } from "./player-cards";
import { getCompletedLessonIdsOf } from "./progress";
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
  friends: PlayerCard[];
  /** Tes Unit yang lulus per Bahasa Target, kosakata dulu lalu Aksara. */
  passedUnitTests: LanguageUnitTests[];
};

export type LanguageUnitTests = {
  languageCode: LanguageCode;
  unitTests: PassedUnitTest[];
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

  const [pictureUrlOf, streakDays, targetLanguages, friends, completedIds] =
    await Promise.all([
      resolveProfilePictures([profile]),
      getStreakDays(accountId),
      getTargetLanguages(accountId),
      listFriends(accountId),
      getCompletedLessonIdsOf(accountId),
    ]);
  return {
    id: accountId,
    nickname: profile.nickname,
    region: formatRegion(profile.regency, profile.province),
    nusaOutfit: languageCodeSchema.parse(profile.nusaOutfit),
    photoUrl: pictureUrlOf(profile),
    streakDays,
    targetLanguages,
    friends,
    passedUnitTests: targetLanguages.map(({ code }) => ({
      languageCode: code,
      unitTests: getPassedUnitTests([
        ...buildVocabularyUnits(code, completedIds),
        ...buildAksaraUnits(AKSARA_SCRIPTS[code], completedIds),
      ]),
    })),
  };
}
