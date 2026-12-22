import { and, eq } from "drizzle-orm";
import type { LanguageCode } from "@/lib/languages";
import { db } from "./client";
import { joinLanguageGroup } from "./language-groups";
import type { DatabaseExecutor } from "./rooms";
import { profiles, userLanguages } from "./schema";

/**
 * Menyimpan Bahasa Target baru dengan XP 0. Hanya bahasa yang benar-benar baru memasukkan Akun
 * ke Grup Bahasa-nya, agar Akun yang pernah keluar dari grup itu tidak dimasukkan lagi.
 * Mengembalikan true bila bahasa itu baru ditambahkan.
 */
export async function insertTargetLanguage(
  accountId: string,
  languageCode: LanguageCode,
  executor: DatabaseExecutor = db,
): Promise<boolean> {
  const added = await executor
    .insert(userLanguages)
    .values({ userId: accountId, languageCode, role: "learning" })
    .onConflictDoNothing()
    .returning({ languageCode: userLanguages.languageCode });
  if (added.length === 0) return false;
  await joinLanguageGroup(accountId, languageCode, executor);
  return true;
}

/**
 * Menambah Bahasa Target setelah onboarding dan langsung menjadikannya Bahasa Aktif, dalam satu transaksi
 * agar keduanya tidak setengah jadi. False bila bahasa itu sudah menjadi Bahasa Target.
 */
export async function addTargetLanguage(
  accountId: string,
  languageCode: LanguageCode,
): Promise<boolean> {
  return db.transaction(async (transaction) => {
    const isAdded = await insertTargetLanguage(
      accountId,
      languageCode,
      transaction,
    );
    if (isAdded) await saveActiveLanguage(accountId, languageCode, transaction);
    return isAdded;
  });
}

/** Menyimpan Bahasa Aktif. False bila kode itu bukan Bahasa Target Akun. */
export async function saveActiveLanguage(
  accountId: string,
  languageCode: LanguageCode,
  executor: DatabaseExecutor = db,
): Promise<boolean> {
  const [target] = await executor
    .select({ languageCode: userLanguages.languageCode })
    .from(userLanguages)
    .where(
      and(
        eq(userLanguages.userId, accountId),
        eq(userLanguages.languageCode, languageCode),
        eq(userLanguages.role, "learning"),
      ),
    );
  if (!target) return false;
  await executor
    .update(profiles)
    .set({ activeLanguageCode: languageCode })
    .where(eq(profiles.id, accountId));
  return true;
}
