import { z } from "zod";
import { FRIENDS_PATH } from "@/lib/friendship";
import {
  isLanguageCode,
  LANGUAGE_CODES,
  LANGUAGE_NAMES,
  languageCodeSchema,
  type LanguageCode,
} from "@/lib/languages";
import {
  getInviteCardStatus,
  isRoomInvitable,
  type InvitableRoom,
} from "@/lib/play-invite";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const GLOBAL_BOARD = "global";

/** Papan Ajakan: Papan Global atau satu Grup Bahasa menurut kode bahasanya. */
export const boardKeySchema = z.union([
  z.literal(GLOBAL_BOARD),
  languageCodeSchema,
]);
export type BoardKey = z.infer<typeof boardKeySchema>;

/** Channel private satu Papan Ajakan; policy di migrasi memakai bentuk yang sama. */
export function boardTopic(boardKey: BoardKey): string {
  return `papan:${boardKey}`;
}

// Kabar di channel papan bahwa isinya berubah (kartu baru atau Room terisi) dan perlu dimuat ulang.
export const BOARD_CHANGED_EVENT = "board-changed";

export const FRIENDS_TABS = ["teman", "grup", "global"] as const;
export type FriendsPageTab = (typeof FRIENDS_TABS)[number];
export const FRIENDS_TAB_PARAM = "tab";

export function parseFriendsTab(
  value: string | string[] | undefined,
): FriendsPageTab {
  const candidate = Array.isArray(value) ? value[0] : value;
  return FRIENDS_TABS.find((tab) => tab === candidate) ?? "teman";
}

export function friendsTabHref(tab: FriendsPageTab, language?: LanguageCode) {
  const params = new URLSearchParams({ [FRIENDS_TAB_PARAM]: tab });
  if (language) params.set(LANGUAGE_PARAM, language);
  return `${FRIENDS_PATH}?${params}`;
}

/** Grup Bahasa yang dibuka: yang diminta, atau grup pertama yang diikuti Akun, atau grup pertama. */
export function pickLanguageGroup(
  requested: string | undefined,
  memberCodes: LanguageCode[],
): LanguageCode {
  if (requested && isLanguageCode(requested)) return requested;
  return memberCodes[0] ?? LANGUAGE_CODES[0];
}

export type BoardPostRefusal =
  | "room-not-invitable"
  | "language-mismatch"
  | "not-a-member"
  | "sender-has-active-card"
  | "room-has-active-card";

/** Alasan kiriman ke papan gagal, termasuk Room atau Pesan Siap Pakai yang tidak ditemukan. */
export type BoardInviteRefusal = BoardPostRefusal | "not-found";

/** Kiriman Kartu Ajakan ke satu Papan Ajakan. */
export type BoardPost = {
  boardKey: BoardKey;
  senderId: string;
  /** Keanggotaan pengirim di Grup Bahasa tujuan; diabaikan untuk Papan Global. */
  isMember: boolean;
  roomId: string;
  room: InvitableRoom & { languageCode: LanguageCode };
};

/** Kartu yang sudah ada di papan tujuan, cukup untuk aturan anti-spam. */
export type BoardCard = {
  senderId: string;
  roomId: string;
  room: Pick<InvitableRoom, "status" | "playerCount" | "expiresAt">;
};

/** Alasan kiriman ditolak, atau null bila boleh. Di setiap papan, satu Akun dan satu Room hanya punya satu kartu aktif. */
export function checkBoardPost(
  post: BoardPost,
  boardCards: BoardCard[],
  now: number,
): BoardPostRefusal | null {
  if (!isRoomInvitable(post.room, post.senderId, now)) {
    return "room-not-invitable";
  }
  if (post.boardKey !== GLOBAL_BOARD) {
    if (post.room.languageCode !== post.boardKey) return "language-mismatch";
    if (!post.isMember) return "not-a-member";
  }
  const activeCards = boardCards.filter(
    ({ room }) => getInviteCardStatus(room, now) === "active",
  );
  if (activeCards.some(({ senderId }) => senderId === post.senderId)) {
    return "sender-has-active-card";
  }
  if (activeCards.some(({ roomId }) => roomId === post.roomId)) {
    return "room-has-active-card";
  }
  return null;
}

export function boardName(boardKey: BoardKey): string {
  return boardKey === GLOBAL_BOARD
    ? UI_TEXT.friends.globalTitle
    : UI_TEXT.friends.groupName(LANGUAGE_NAMES[boardKey]);
}
