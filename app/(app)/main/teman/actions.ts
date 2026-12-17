"use server";

import { refresh } from "next/cache";
import { changeFriendship } from "@/lib/db/friends";
import { getLearner } from "@/lib/db/learning";
import { friendshipActionSchema, type FriendshipState } from "@/lib/friendship";
import { accountIdSchema } from "@/lib/player";
import { allowFriendRequest } from "@/lib/rate-limit";

/** Keadaan baru setelah tindakan, atau null bila masukan tidak sah, terlalu sering, atau tidak boleh. */
export async function changeFriendshipAction(
  otherId: unknown,
  action: unknown,
): Promise<FriendshipState | null> {
  const parsedId = accountIdSchema.safeParse(otherId);
  const parsedAction = friendshipActionSchema.safeParse(action);
  if (!parsedId.success || !parsedAction.success) return null;

  const learner = await getLearner();
  if (parsedAction.data === "send" && !allowFriendRequest(learner.id)) {
    return null;
  }
  const next = await changeFriendship(
    learner.id,
    parsedId.data,
    parsedAction.data,
  );
  // Daftar Teman dan lonceng di halaman yang sedang terbuka ikut diperbarui.
  if (next) refresh();
  return next;
}
