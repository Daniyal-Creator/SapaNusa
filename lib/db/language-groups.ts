import { and, count, eq } from "drizzle-orm";
import { LANGUAGE_CODES, type LanguageCode } from "@/lib/languages";
import { db } from "./client";
import type { Transaction } from "./rooms";
import { languageGroupMembers } from "./schema";

type Writer = Transaction | typeof db;

export type LanguageGroup = {
  languageCode: LanguageCode;
  memberCount: number;
  isMember: boolean;
};

/** Memasukkan Akun ke Grup Bahasa; dipanggil saat Bahasa Target ditambahkan. */
export async function joinLanguageGroup(
  accountId: string,
  languageCode: LanguageCode,
  writer: Writer = db,
): Promise<void> {
  await writer
    .insert(languageGroupMembers)
    .values({ userId: accountId, languageCode })
    .onConflictDoNothing();
}

export async function leaveLanguageGroup(
  accountId: string,
  languageCode: LanguageCode,
): Promise<void> {
  await db
    .delete(languageGroupMembers)
    .where(
      and(
        eq(languageGroupMembers.userId, accountId),
        eq(languageGroupMembers.languageCode, languageCode),
      ),
    );
}

export async function isLanguageGroupMember(
  accountId: string,
  languageCode: LanguageCode,
  reader: Writer = db,
): Promise<boolean> {
  const [row] = await reader
    .select({ userId: languageGroupMembers.userId })
    .from(languageGroupMembers)
    .where(
      and(
        eq(languageGroupMembers.userId, accountId),
        eq(languageGroupMembers.languageCode, languageCode),
      ),
    );
  return Boolean(row);
}

/** Satu Grup Bahasa untuk setiap bahasa Room, grup milik Akun lebih dulu. */
export async function listLanguageGroups(
  accountId: string,
): Promise<LanguageGroup[]> {
  const [counts, memberships] = await Promise.all([
    db
      .select({
        languageCode: languageGroupMembers.languageCode,
        total: count(),
      })
      .from(languageGroupMembers)
      .groupBy(languageGroupMembers.languageCode),
    db
      .select({ languageCode: languageGroupMembers.languageCode })
      .from(languageGroupMembers)
      .where(eq(languageGroupMembers.userId, accountId)),
  ]);
  const countOf = new Map(
    counts.map(({ languageCode, total }) => [languageCode, total]),
  );
  const memberOf = new Set(memberships.map(({ languageCode }) => languageCode));
  const groups = LANGUAGE_CODES.map((languageCode) => ({
    languageCode,
    memberCount: countOf.get(languageCode) ?? 0,
    isMember: memberOf.has(languageCode),
  }));
  return [
    ...groups.filter(({ isMember }) => isMember),
    ...groups.filter(({ isMember }) => !isMember),
  ];
}
