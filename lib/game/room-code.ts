export const ROOM_CODE_LENGTH = 6;
// Tanpa 0, O, 1, dan I agar kode tidak salah dibaca saat dibagikan.
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const ROOM_CODE_PATTERN = new RegExp(
  `^[${ROOM_CODE_ALPHABET}]{${ROOM_CODE_LENGTH}}$`,
);

export function generateRoomCode(random: () => number): string {
  return Array.from(
    { length: ROOM_CODE_LENGTH },
    () => ROOM_CODE_ALPHABET[Math.floor(random() * ROOM_CODE_ALPHABET.length)],
  ).join("");
}

export function normalizeRoomCode(input: string): string {
  return input.replace(/\s/g, "").toUpperCase();
}

export function isValidRoomCode(code: string): boolean {
  return ROOM_CODE_PATTERN.test(code);
}
