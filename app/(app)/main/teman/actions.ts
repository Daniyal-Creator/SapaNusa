"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { changeFriendship, getFriendshipStates } from "@/lib/db/friends";
import { getLearner, getUnits } from "@/lib/db/learning";
import {
  createRoomWithBoardInvite,
  postBoardInvite,
  sendFriendInvites,
} from "@/lib/db/play-invites";
import {
  countCompletedLessons,
  gameKindSchema,
  isGameUnlocked,
  REQUIRED_COMPLETED_LESSONS,
} from "@/lib/game/game-gates";
import { ROOM_PATHS } from "@/lib/game/room";
import { LANGUAGE_NAMES, languageCodeSchema } from "@/lib/languages";
import { isValidRoomCode } from "@/lib/game/room-code";
import {
  boardKeySchema,
  GLOBAL_BOARD,
  type BoardKey,
  type BoardInviteRefusal,
} from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";
import { friendshipActionSchema, type FriendshipState } from "@/lib/friendship";
import { accountIdSchema } from "@/lib/player";
import { broadcast } from "@/lib/realtime/broadcast";
import {
  announceBoardChanged,
  deliverInvites,
} from "@/lib/realtime/play-invite-broadcasts";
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
  refresh();
  // Hanya permintaan baru dan permintaan yang diterima dikabarkan; penolakan dan penghapusan tetap diam-diam.
  if (next === "outgoing" || next === "friends") {
    await broadcast(accountTopic(parsedId.data), [
      { name: NOTIFICATIONS_CHANGED_EVENT, payload: {} },
    ]);
  }
  return next;
}

// Batas atas pilihan Teman dalam satu kali Ajak, agar satu permintaan tidak membebani server.
const MAX_INVITED_FRIENDS = 20;

const friendInviteSchema = z.object({
  roomCode: z.string().refine(isValidRoomCode),
  friendIds: z.array(accountIdSchema).min(1).max(MAX_INVITED_FRIENDS),
  messageId: z.string(),
});

/** Jumlah Teman yang benar-benar diajak, atau null bila Room tidak bisa diajakkan atau masukan tidak sah. */
export async function inviteFriendsAction(
  input: unknown,
): Promise<number | null> {
  const parsed = friendInviteSchema.safeParse(input);
  if (!parsed.success) return null;
  const learner = await getLearner();
  const { roomCode, friendIds, messageId } = parsed.data;
  const result = await sendFriendInvites(
    learner.id,
    roomCode,
    friendIds,
    messageId,
  );
  if (!result.ok) return null;
  await deliverInvites(result.deliveries);
  return result.deliveries.length;
}

const boardInviteSchema = z.object({
  roomCode: z.string().refine(isValidRoomCode),
  boardKeys: z.array(boardKeySchema).min(1),
  messageId: z.string(),
});

export type BoardInviteOutcome = {
  boardKey: BoardKey;
  refusal: BoardInviteRefusal | null;
};

/** Mengirim Kartu Ajakan ke setiap papan terpilih; hasilnya per papan, atau null bila masukan tidak sah. */
export async function inviteToBoardsAction(
  input: unknown,
): Promise<BoardInviteOutcome[] | null> {
  const parsed = boardInviteSchema.safeParse(input);
  if (!parsed.success) return null;
  const learner = await getLearner();
  const { roomCode, boardKeys, messageId } = parsed.data;
  const outcomes: BoardInviteOutcome[] = [];
  // Berurutan agar kunci per pengirim tidak saling menunggu dalam satu permintaan.
  for (const boardKey of new Set(boardKeys)) {
    const result = await postBoardInvite({
      senderId: learner.id,
      roomCode,
      boardKey,
      messageId,
    });
    outcomes.push({ boardKey, refusal: result.ok ? null : result.reason });
    if (result.ok) {
      await announceBoardChanged(boardKey);
    }
  }
  return outcomes;
}

const boardRoomSchema = z.object({
  boardKey: boardKeySchema,
  game: gameKindSchema,
  // Hanya dipakai di Papan Global; Grup Bahasa selalu memakai bahasanya sendiri.
  languageCode: languageCodeSchema,
  messageId: z.string(),
});

/** Membuat Room lalu memasang Kartu Ajakannya di papan, lalu membuka Ruang Tunggu; mengembalikan pesan bila gagal. */
export async function createBoardRoomAction(input: unknown): Promise<string> {
  const parsed = boardRoomSchema.safeParse(input);
  if (!parsed.success) return UI_TEXT.playInvite.sendFailed;
  const { boardKey, game, messageId } = parsed.data;
  const languageCode =
    boardKey === GLOBAL_BOARD ? parsed.data.languageCode : boardKey;
  const learner = await getLearner();
  // Syarat Pelajaran sama dengan membuat Room dari halaman Main.
  const completedLessons = countCompletedLessons(await getUnits(languageCode));
  if (!isGameUnlocked(game, completedLessons)) {
    return UI_TEXT.play.locked(
      REQUIRED_COMPLETED_LESSONS[game],
      LANGUAGE_NAMES[languageCode],
    );
  }
  const result = await createRoomWithBoardInvite(
    { game, languageCode, hostId: learner.id },
    boardKey,
    messageId,
  );
  if (!result.ok) return UI_TEXT.playInvite.refusals[result.reason];
  await announceBoardChanged(boardKey);
  redirect(ROOM_PATHS[game](result.room.code));
}
