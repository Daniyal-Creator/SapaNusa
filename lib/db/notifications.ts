import { count, eq } from "drizzle-orm";
import { db } from "./client";
import { countActiveIncomingInvites } from "./play-invites";
import { friendRequests } from "./schema";

/** Jumlah kabar yang menunggu jawaban Akun: Permintaan Pertemanan masuk dan Ajakan Main aktif. */
export async function countNotifications(accountId: string): Promise<number> {
  const [[requests], invites] = await Promise.all([
    db
      .select({ total: count() })
      .from(friendRequests)
      .where(eq(friendRequests.receiverId, accountId)),
    countActiveIncomingInvites(accountId),
  ]);
  return (requests?.total ?? 0) + invites;
}
