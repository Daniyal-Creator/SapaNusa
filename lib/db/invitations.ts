import { and, desc, eq, isNotNull } from "drizzle-orm";
import { getHighestBadgeTier, type BadgeTier } from "@/lib/achievement/badges";
import type { InviteTrail } from "@/lib/invitation";
import { getTargetLanguages, type TargetLanguage } from "./learning";
import { db } from "./client";
import { makeFriends } from "./friends";
import {
  profileCardColumns,
  toProfileCard,
  type ProfileCard,
} from "./player-cards";
import { signOptionalPhotoPaths } from "./profile-photo";
import { invitations, profiles, rooms } from "./schema";

export type Inviter = ProfileCard & {
  targetLanguages: TargetLanguage[];
  highestBadge: BadgeTier | null;
};

// Hanya data yang memang tampil di halaman publik Undangan; email dan asal daerah tidak ikut.
export async function findInviter(inviteCode: string): Promise<Inviter | null> {
  const [profile] = await db
    .select({ id: profiles.id, ...profileCardColumns })
    .from(profiles)
    .where(
      and(eq(profiles.inviteCode, inviteCode), isNotNull(profiles.onboardedAt)),
    );
  if (!profile) return null;

  const [photoUrlOf, targetLanguages] = await Promise.all([
    signOptionalPhotoPaths([profile.photoPath]),
    getTargetLanguages(profile.id),
  ]);
  return {
    ...toProfileCard(profile, photoUrlOf),
    targetLanguages,
    highestBadge: getHighestBadgeTier(targetLanguages.map(({ xp }) => xp)),
  };
}

export async function getInviteCode(learnerId: string): Promise<string> {
  const [profile] = await db
    .select({ inviteCode: profiles.inviteCode })
    .from(profiles)
    .where(eq(profiles.id, learnerId));
  if (!profile) throw new Error("Profil tidak ditemukan.");
  return profile.inviteCode;
}

// Tautan Room menunjuk pembuat Room, termasuk Room yang sudah ditutup.
async function findInviterId(trail: InviteTrail): Promise<string | null> {
  const [inviter] =
    trail.kind === "invite"
      ? await db
          .select({ id: profiles.id })
          .from(profiles)
          .where(eq(profiles.inviteCode, trail.code))
      : await db
          .select({ id: rooms.hostId })
          .from(rooms)
          .where(eq(rooms.code, trail.code));
  return inviter?.id ?? null;
}

/** Mencatat Teman Undangan dan menjadikannya Teman; rujukan yang tidak ditemukan atau menunjuk dirinya sendiri dilewati. */
export async function recordInvitation(
  inviteeId: string,
  trail: InviteTrail,
): Promise<void> {
  const inviterId = await findInviterId(trail);
  if (!inviterId || inviterId === inviteeId) return;
  await db.transaction(async (transaction) => {
    const [recorded] = await transaction
      .insert(invitations)
      .values({ inviteeId, inviterId, source: trail.kind })
      .onConflictDoNothing()
      .returning({ inviteeId: invitations.inviteeId });
    // Teman Undangan otomatis menjadi Teman Pengundangnya.
    if (recorded) await makeFriends(inviteeId, inviterId, transaction);
  });
}

export type InvitedFriend = ProfileCard & { id: string };

export async function listInvitedFriends(
  inviterId: string,
): Promise<InvitedFriend[]> {
  const rows = await db
    .select({ id: profiles.id, ...profileCardColumns })
    .from(invitations)
    .innerJoin(profiles, eq(profiles.id, invitations.inviteeId))
    .where(eq(invitations.inviterId, inviterId))
    .orderBy(desc(invitations.createdAt));
  const photoUrlOf = await signOptionalPhotoPaths(
    rows.map(({ photoPath }) => photoPath),
  );
  return rows.map((row) => ({ id: row.id, ...toProfileCard(row, photoUrlOf) }));
}
