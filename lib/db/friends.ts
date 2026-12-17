import { and, desc, eq, inArray, isNotNull, or, sql } from "drizzle-orm";
import {
  applyFriendshipAction,
  type FriendshipAction,
  type FriendshipState,
} from "@/lib/friendship";
import { db } from "./client";
import { loadPlayerCards, type PlayerCard } from "./player-cards";
import type { DatabaseExecutor } from "./rooms";
import { friendRequests, friendships, profiles } from "./schema";

function orderedPair(accountId: string, otherId: string) {
  return accountId < otherId
    ? { firstId: accountId, secondId: otherId }
    : { firstId: otherId, secondId: accountId };
}

/** Keadaan pertemanan sebuah Akun terhadap setiap Akun lain dalam daftar. */
export async function getFriendshipStates(
  viewerId: string,
  otherIds: string[],
  executor: DatabaseExecutor = db,
): Promise<Record<string, FriendshipState>> {
  if (otherIds.length === 0) return {};
  const [friendRows, requestRows] = await Promise.all([
    executor
      .select({ firstId: friendships.firstId, secondId: friendships.secondId })
      .from(friendships)
      .where(
        or(
          and(
            eq(friendships.firstId, viewerId),
            inArray(friendships.secondId, otherIds),
          ),
          and(
            eq(friendships.secondId, viewerId),
            inArray(friendships.firstId, otherIds),
          ),
        ),
      ),
    executor
      .select({
        senderId: friendRequests.senderId,
        receiverId: friendRequests.receiverId,
      })
      .from(friendRequests)
      .where(
        or(
          and(
            eq(friendRequests.senderId, viewerId),
            inArray(friendRequests.receiverId, otherIds),
          ),
          and(
            eq(friendRequests.receiverId, viewerId),
            inArray(friendRequests.senderId, otherIds),
          ),
        ),
      ),
  ]);
  const friendIds = new Set(
    friendRows.map(({ firstId, secondId }) =>
      firstId === viewerId ? secondId : firstId,
    ),
  );
  const requestStates = new Map(
    requestRows.map(({ senderId, receiverId }) =>
      senderId === viewerId
        ? [receiverId, "outgoing" as const]
        : [senderId, "incoming" as const],
    ),
  );

  return Object.fromEntries(
    otherIds.map((otherId): [string, FriendshipState] => {
      if (otherId === viewerId) return [otherId, "self"];
      if (friendIds.has(otherId)) return [otherId, "friends"];
      return [otherId, requestStates.get(otherId) ?? "none"];
    }),
  );
}

// Semua jejak hubungan pasangan dihapus dulu, lalu hanya keadaan barunya yang ditulis.
async function writeFriendship(
  executor: DatabaseExecutor,
  viewerId: string,
  otherId: string,
  state: FriendshipState,
): Promise<void> {
  const pair = orderedPair(viewerId, otherId);
  await executor
    .delete(friendRequests)
    .where(
      or(
        and(
          eq(friendRequests.senderId, viewerId),
          eq(friendRequests.receiverId, otherId),
        ),
        and(
          eq(friendRequests.senderId, otherId),
          eq(friendRequests.receiverId, viewerId),
        ),
      ),
    );
  if (state === "outgoing") {
    await executor
      .insert(friendRequests)
      .values({ senderId: viewerId, receiverId: otherId });
  } else if (state === "friends") {
    await executor.insert(friendships).values(pair).onConflictDoNothing();
  } else {
    await executor
      .delete(friendships)
      .where(
        and(
          eq(friendships.firstId, pair.firstId),
          eq(friendships.secondId, pair.secondId),
        ),
      );
  }
}

/** Menjalankan tindakan pertemanan; mengembalikan keadaan baru, atau null bila tidak boleh. */
export async function changeFriendship(
  viewerId: string,
  otherId: string,
  action: FriendshipAction,
): Promise<FriendshipState | null> {
  return db.transaction(async (transaction) => {
    // Dua Akun yang saling mengirim bersamaan harus bergiliran agar tidak lahir dua permintaan.
    const { firstId, secondId } = orderedPair(viewerId, otherId);
    await transaction.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${`${firstId}:${secondId}`}))`,
    );
    // Id yang tidak dikenal ditolak di sini, bukan lewat galat foreign key saat menulis.
    const [other] = await transaction
      .select({ id: profiles.id })
      .from(profiles)
      .where(and(eq(profiles.id, otherId), isNotNull(profiles.onboardedAt)));
    if (!other) return null;
    const states = await getFriendshipStates(viewerId, [otherId], transaction);
    const next = applyFriendshipAction(states[otherId], action);
    if (next) await writeFriendship(transaction, viewerId, otherId, next);
    return next;
  });
}

/** Menjadikan dua Akun Teman tanpa permintaan, misalnya Teman Undangan dan Pengundangnya. */
export function makeFriends(
  accountId: string,
  otherId: string,
  executor: DatabaseExecutor = db,
): Promise<void> {
  return writeFriendship(executor, accountId, otherId, "friends");
}

export async function listFriends(viewerId: string): Promise<PlayerCard[]> {
  const rows = await db
    .select({ firstId: friendships.firstId, secondId: friendships.secondId })
    .from(friendships)
    .where(
      or(eq(friendships.firstId, viewerId), eq(friendships.secondId, viewerId)),
    )
    .orderBy(desc(friendships.createdAt));
  return loadPlayerCards(
    rows.map(({ firstId, secondId }) =>
      firstId === viewerId ? secondId : firstId,
    ),
  );
}

export type FriendRequestLists = {
  incoming: PlayerCard[];
  outgoing: PlayerCard[];
};

export async function listFriendRequests(
  viewerId: string,
): Promise<FriendRequestLists> {
  const rows = await db
    .select({
      senderId: friendRequests.senderId,
      receiverId: friendRequests.receiverId,
    })
    .from(friendRequests)
    .where(
      or(
        eq(friendRequests.senderId, viewerId),
        eq(friendRequests.receiverId, viewerId),
      ),
    )
    .orderBy(desc(friendRequests.createdAt));
  const [incoming, outgoing] = await Promise.all([
    loadPlayerCards(
      rows.flatMap(({ senderId, receiverId }) =>
        receiverId === viewerId ? [senderId] : [],
      ),
    ),
    loadPlayerCards(
      rows.flatMap(({ senderId, receiverId }) =>
        senderId === viewerId ? [receiverId] : [],
      ),
    ),
  ]);
  return { incoming, outgoing };
}
