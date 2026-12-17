import { count, eq } from "drizzle-orm";
import { db } from "./client";
import { friendRequests } from "./schema";

/** Jumlah kabar yang menunggu jawaban Akun: Permintaan Pertemanan yang masuk. */
export async function countNotifications(accountId: string): Promise<number> {
  const [row] = await db
    .select({ total: count() })
    .from(friendRequests)
    .where(eq(friendRequests.receiverId, accountId));
  return row?.total ?? 0;
}
