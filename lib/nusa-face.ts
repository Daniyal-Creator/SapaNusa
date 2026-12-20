import type { NusaMouth } from "@/lib/nusa-rig";

const BLINK_INTERVAL_MS = 4200;
const BLINK_DURATION_MS = 170;
const HALF_TURN = Math.PI;

const TALK_MS_PER_CHARACTER = 45;
const MIN_TALK_MS = 700;
const MAX_TALK_MS = 2600;
const TALK_SYLLABLE_MS = 130;

/** 1 berarti mata terbuka penuh, 0 terpejam. Kedip singkat setiap beberapa detik. */
export function getEyeOpenness(clockMs: number): number {
  const sinceBlink = clockMs % BLINK_INTERVAL_MS;
  if (sinceBlink >= BLINK_DURATION_MS) return 1;
  return 1 - Math.sin((sinceBlink / BLINK_DURATION_MS) * HALF_TURN);
}

/** Lama Nusa "berbicara" mengikuti panjang kalimat di balonnya. */
export function getTalkDurationMs(speechText: string): number {
  const duration = speechText.length * TALK_MS_PER_CHARACTER;
  return Math.min(Math.max(duration, MIN_TALK_MS), MAX_TALK_MS);
}

// Bergantian antara mulut terbuka, mulut ekspresi, dan bentuk O supaya terlihat seperti mengucap
// suku kata, lalu kembali ke mulut ekspresi setelah kalimatnya selesai.
export function getTalkingMouth(
  expressionMouth: NusaMouth,
  sinceSpeechMs: number,
  talkDurationMs: number,
): NusaMouth {
  if (sinceSpeechMs >= talkDurationMs) return expressionMouth;
  const syllables: readonly NusaMouth[] = [
    "talk",
    expressionMouth,
    "o",
    expressionMouth,
  ];
  const syllable = Math.floor(sinceSpeechMs / TALK_SYLLABLE_MS);
  return syllables[syllable % syllables.length];
}

// Ambang volume suara Nusa yang sedang diputar (0..1): di bawah ini mulut kembali ke ekspresinya.
const AUDIBLE_VOICE_LEVEL = 0.1;
const LOUD_VOICE_LEVEL = 0.6;

/** Mulut mengikuti suara Nusa yang sedang diputar, bukan pengatur waktu suku kata. */
export function getVoiceMouth(
  expressionMouth: NusaMouth,
  voiceLevel: number,
): NusaMouth {
  if (voiceLevel < AUDIBLE_VOICE_LEVEL) return expressionMouth;
  return voiceLevel >= LOUD_VOICE_LEVEL ? "o" : "talk";
}
