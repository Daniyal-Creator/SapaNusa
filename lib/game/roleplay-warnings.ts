import { toNormalizedWords } from "@/lib/speech/compare";

export const SILENCE_LIMIT_MS = 20_000;
export const OFF_TOPIC_LIMIT_MS = 45_000;
export const MAX_WARNINGS = 3;

// shortcut: daftar pendek buatan tim; pindahkan ke lib/game/blocked-words.ts dengan daftar lengkap yang diperiksa tim.
const BLOCKED_WORDS = new Set([
  "anjing",
  "asu",
  "bajingan",
  "bangsat",
  "goblok",
  "jancok",
  "jancuk",
  "kehed",
]);

export type WarningKind = "silence" | "off-topic" | "profanity";

export type WarningState = {
  count: number;
  lastSpeechAt: number;
  lastKeyPhraseAt: number;
};

export type WarningEvent =
  | { type: "tick"; at: number }
  | { type: "speech"; at: number; text: string; hasKeyPhrase: boolean }
  // Hasil pemeriksaan topik oleh AI; frasa kunci tetap menjadi patokan bila AI tidak menjawab.
  | { type: "topic"; at: number; isOnTopic: boolean };

export type WarningStep = { state: WarningState; warning: WarningKind | null };

export function createWarningState(startedAt: number): WarningState {
  return { count: 0, lastSpeechAt: startedAt, lastKeyPhraseAt: startedAt };
}

export function containsBlockedWord(text: string): boolean {
  return toNormalizedWords(text).some((word) => BLOCKED_WORDS.has(word));
}

export function isSessionForfeited(state: WarningState): boolean {
  return state.count >= MAX_WARNINGS;
}

function warn(state: WarningState, warning: WarningKind): WarningStep {
  return { state: { ...state, count: state.count + 1 }, warning };
}

// Setelah Peringatan, penghitung waktunya dimulai ulang agar Peringatan yang sama tidak muncul tiap detik.
export function reduceWarnings(
  state: WarningState,
  event: WarningEvent,
): WarningStep {
  if (isSessionForfeited(state)) return { state, warning: null };

  if (event.type === "speech") {
    const next = {
      ...state,
      lastSpeechAt: event.at,
      lastKeyPhraseAt: event.hasKeyPhrase ? event.at : state.lastKeyPhraseAt,
    };
    return containsBlockedWord(event.text)
      ? warn(next, "profanity")
      : { state: next, warning: null };
  }

  if (event.type === "topic") {
    const next = { ...state, lastKeyPhraseAt: event.at };
    return event.isOnTopic
      ? { state: next, warning: null }
      : warn(next, "off-topic");
  }

  if (event.at - state.lastSpeechAt >= SILENCE_LIMIT_MS) {
    return warn({ ...state, lastSpeechAt: event.at }, "silence");
  }
  if (event.at - state.lastKeyPhraseAt >= OFF_TOPIC_LIMIT_MS) {
    return warn({ ...state, lastKeyPhraseAt: event.at }, "off-topic");
  }
  return { state, warning: null };
}
