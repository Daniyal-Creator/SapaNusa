import type { NusaMood } from "@/components/nusa/rigs";

/** Lama soal dibiarkan tanpa interaksi sebelum Nusa mulai bosan. */
export const BORED_AFTER_MS = 7000;

/** Nusa hanya bosan saat sedang diam menunggu; reaksi lain (bicara, senang, sedih) tidak diganggu. */
export function getWaitingMood(
  mood: NusaMood,
  isPlayerInactive: boolean,
): NusaMood {
  return mood === "idle" && isPlayerInactive ? "bored" : mood;
}
