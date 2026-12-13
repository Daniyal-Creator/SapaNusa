import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { profiles, userLanguages, xpEvents } from "@/lib/db/schema";
import type { LanguageCode } from "@/lib/languages";
import { createTestAccount, type TestAccount } from "./accounts";

// XP jauh di atas pelajar sungguhan agar Akun tes pasti masuk 10 besar; batas kolom integer sekitar 2,1 miliar.
export const TOP_XP = 1_000_000_000;

type RankedLearner = {
  nickname: string;
  regency?: string | null;
  province?: string | null;
  xp: Partial<Record<LanguageCode, number>>;
  /** Waktu XP terakhir; menentukan urutan bila XP sama. */
  reachedAt?: Date;
};

export type RankedAccount = TestAccount & { nickname: string };

export function uniqueNickname(prefix: string) {
  return `${prefix}-${randomUUID().slice(0, 6)}`;
}

/** Akun tes yang sudah onboarding dengan XP tertentu, tanpa progres Pelajaran. */
export async function createRankedAccount({
  nickname,
  regency = null,
  province = null,
  xp,
  reachedAt = new Date(),
}: RankedLearner): Promise<RankedAccount> {
  const account = await createTestAccount();
  await db
    .update(profiles)
    .set({ nickname, regency, province, onboardedAt: new Date() })
    .where(eq(profiles.id, account.id));
  const languages = Object.entries(xp);
  await db.insert(userLanguages).values(
    languages.map(([languageCode, amount]) => ({
      userId: account.id,
      languageCode,
      role: "learning" as const,
      xp: amount,
    })),
  );
  await db.insert(xpEvents).values(
    languages.map(([languageCode, amount]) => ({
      userId: account.id,
      languageCode,
      source: "lesson" as const,
      amount,
      referenceId: "e2e-leaderboard",
      createdAt: reachedAt,
    })),
  );
  return { ...account, nickname };
}
