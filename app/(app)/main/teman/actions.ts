"use server";

import { refresh } from "next/cache";
import { changeFriendship, getFriendshipStates } from "@/lib/db/friends";
import { getLearner } from "@/lib/db/learning";
import { friendshipActionSchema, type FriendshipState } from "@/lib/friendship";
import { accountIdSchema } from "@/lib/player";
import { broadcast } from "@/lib/realtime/broadcast";
import {
  accountTopic,
  NOTIFICATIONS_CHANGED_EVENT,
} from "@/lib/realtime/topics";
import { allowFriendRequest } from "@/lib/rate-limit";

/** Keadaan pertemanan dengan satu Akun, untuk Menu Pemain di layar yang tidak memuatnya dari server. */
export async function readFriendshipAction(
  otherId: unknown,
): Promise<FriendshipState | null> {
  const parsedId = accountIdSchema.safeParse(otherId);
  if (!parsedId.success) return null;
  const learner = await getLearner();
  const states = await getFriendshipStates(learner.id, [parsedId.data]);
  return states[parsedId.data];
}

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
  if (!next) return null;
  // Halaman pelaku dimuat ulang langsung; Akun lain diberi kabar lewat channel-nya.
  refresh();
  await broadcast(accountTopic(parsedId.data), [
    { name: NOTIFICATIONS_CHANGED_EVENT, payload: {} },
  ]);
  return next;
}
