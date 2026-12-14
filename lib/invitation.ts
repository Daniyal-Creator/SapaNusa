import { z } from "zod";
import { findRoomCodeInPath } from "@/lib/game/room";
import { isValidRoomCode, ROOM_CODE_ALPHABET } from "@/lib/game/room-code";

export const INVITE_PATH = "/undangan";
// Sama dengan panjang yang dibuat generate_invite_code di migrasi 0015.
const INVITE_CODE_LENGTH = 8;
const INVITE_PATH_PATTERN = new RegExp(`^${INVITE_PATH}/([^/]+)$`);
const INVITE_CODE_PATTERN = new RegExp(
  `^[${ROOM_CODE_ALPHABET}]{${INVITE_CODE_LENGTH}}$`,
);

export const INVITE_TRAIL_COOKIE = "jejak-undangan";
const INVITE_TRAIL_LIFETIME_DAYS = 7;
export const INVITE_TRAIL_MAX_AGE_SECONDS =
  INVITE_TRAIL_LIFETIME_DAYS * 24 * 60 * 60;

export function isValidInviteCode(code: string): boolean {
  return INVITE_CODE_PATTERN.test(code);
}

export function invitePath(code: string): string {
  return `${INVITE_PATH}/${code}`;
}

const inviteTrailSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("invite"),
    code: z.string().refine(isValidInviteCode),
    openedAt: z.number(),
  }),
  z.object({
    kind: z.literal("room"),
    code: z.string().refine(isValidRoomCode),
    openedAt: z.number(),
  }),
]);

/** Tautan ajakan terakhir yang dibuka tamu di perangkat ini; menentukan Pengundang saat onboarding selesai. */
export type InviteTrail = z.infer<typeof inviteTrailSchema>;

export function inviteTrailFromPath(
  pathname: string,
  openedAt: number,
): InviteTrail | null {
  const inviteCode = pathname.match(INVITE_PATH_PATTERN)?.[1];
  if (inviteCode && isValidInviteCode(inviteCode)) {
    return { kind: "invite", code: inviteCode, openedAt };
  }
  const roomCode = findRoomCodeInPath(pathname);
  return roomCode ? { kind: "room", code: roomCode, openedAt } : null;
}

export function serializeInviteTrail(trail: InviteTrail): string {
  return JSON.stringify(trail);
}

// Cookie bisa diubah pemiliknya, jadi isinya divalidasi dan umurnya diperiksa lagi di server.
export function readInviteTrail(
  cookieValue: string | undefined,
  now: number,
): InviteTrail | null {
  if (!cookieValue) return null;
  let json: unknown;
  try {
    json = JSON.parse(cookieValue);
  } catch {
    return null;
  }
  const parsed = inviteTrailSchema.safeParse(json);
  if (!parsed.success) return null;
  const ageSeconds = (now - parsed.data.openedAt) / 1000;
  return ageSeconds <= INVITE_TRAIL_MAX_AGE_SECONDS ? parsed.data : null;
}
