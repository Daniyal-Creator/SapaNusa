import { z } from "zod";

export const FRIENDS_PATH = "/main/teman";

/** Hubungan satu Akun dengan Akun lain, dilihat dari sisi Akun pertama. */
export type FriendshipState =
  "self" | "none" | "outgoing" | "incoming" | "friends";

export const friendshipActionSchema = z.enum([
  "send",
  "accept",
  "reject",
  "cancel",
  "remove",
]);
export type FriendshipAction = z.infer<typeof friendshipActionSchema>;

const TRANSITIONS: Partial<
  Record<FriendshipState, Partial<Record<FriendshipAction, FriendshipState>>>
> = {
  none: { send: "outgoing" },
  // Mengirim ke Akun yang sudah meminta lebih dulu berarti setuju, jadi tidak ada dua permintaan yang menggantung.
  incoming: { send: "friends", accept: "friends", reject: "none" },
  outgoing: { cancel: "none" },
  friends: { remove: "none" },
};

/** Keadaan baru setelah tindakan, atau null bila tindakan itu tidak boleh dari keadaan ini. */
export function applyFriendshipAction(
  state: FriendshipState,
  action: FriendshipAction,
): FriendshipState | null {
  return TRANSITIONS[state]?.[action] ?? null;
}
