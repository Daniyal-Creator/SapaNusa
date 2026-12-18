import type { NusaMood } from "@/components/nusa/rigs";

export const GAME_TOUR_CONTEXTS = [
  "duel-lobby",
  "duel-match",
  "roleplay-lobby",
  "roleplay-setup",
  "roleplay-cards",
  "roleplay-session",
] as const;

export type GameTourContext = (typeof GAME_TOUR_CONTEXTS)[number];

export type GameTourTargetId =
  | "room-code"
  | "room-alternative"
  | "room-ready"
  | "duel-own-health"
  | "duel-opponent-health"
  | "duel-timer"
  | "duel-options"
  | "roleplay-language"
  | "roleplay-mode"
  | "roleplay-card-list"
  | "roleplay-card-confirm"
  | "session-card"
  | "session-transcript"
  | "session-controls"
  | "session-finish";

export type GameTourStepId =
  | "duel-room-code"
  | "duel-practice-bot"
  | "duel-ready"
  | "duel-own-health"
  | "duel-opponent-health"
  | "duel-timer"
  | "duel-options"
  | "roleplay-room-code"
  | "roleplay-practice-solo"
  | "roleplay-ready"
  | "roleplay-language"
  | "roleplay-mode"
  | "roleplay-card-list"
  | "roleplay-card-confirm"
  | "session-card"
  | "session-transcript"
  | "session-controls"
  | "session-finish";

export type GameTourStep = {
  id: GameTourStepId;
  target: GameTourTargetId;
  mood: NusaMood;
};

export const GAME_TOUR_STORAGE_KEY_PREFIX = "sapanusa:game-tour:v1:";
export const GAME_TOUR_SEEN_VALUE = "seen";

// Konteks dengan waktu berjalan atau lawan manusia: putar ulang tur tidak boleh menahan klik pemain.
const LIVE_GAME_TOUR_CONTEXTS: ReadonlySet<GameTourContext> = new Set([
  "duel-match",
  "roleplay-session",
]);

export const GAME_TOUR_STEPS: Record<GameTourContext, readonly GameTourStep[]> =
  {
    "duel-lobby": [
      { id: "duel-room-code", target: "room-code", mood: "wave" },
      { id: "duel-practice-bot", target: "room-alternative", mood: "happy" },
      { id: "duel-ready", target: "room-ready", mood: "talk" },
    ],
    "duel-match": [
      { id: "duel-own-health", target: "duel-own-health", mood: "talk" },
      {
        id: "duel-opponent-health",
        target: "duel-opponent-health",
        mood: "think",
      },
      { id: "duel-timer", target: "duel-timer", mood: "talk" },
      { id: "duel-options", target: "duel-options", mood: "happy" },
    ],
    "roleplay-lobby": [
      { id: "roleplay-room-code", target: "room-code", mood: "wave" },
      {
        id: "roleplay-practice-solo",
        target: "room-alternative",
        mood: "happy",
      },
      { id: "roleplay-ready", target: "room-ready", mood: "talk" },
    ],
    "roleplay-setup": [
      { id: "roleplay-language", target: "roleplay-language", mood: "wave" },
      { id: "roleplay-mode", target: "roleplay-mode", mood: "talk" },
    ],
    "roleplay-cards": [
      { id: "roleplay-card-list", target: "roleplay-card-list", mood: "talk" },
      {
        id: "roleplay-card-confirm",
        target: "roleplay-card-confirm",
        mood: "happy",
      },
    ],
    "roleplay-session": [
      { id: "session-card", target: "session-card", mood: "talk" },
      { id: "session-transcript", target: "session-transcript", mood: "think" },
      { id: "session-controls", target: "session-controls", mood: "wave" },
      { id: "session-finish", target: "session-finish", mood: "happy" },
    ],
  };

export function getGameTourStorageKey(
  context: GameTourContext,
  learnerId: string,
): string {
  return `${GAME_TOUR_STORAGE_KEY_PREFIX}${context}:${learnerId}`;
}

// Langkah yang sasarannya tidak tampil (misalnya tombol mode saat Ruang Peran terkunci) dilewati.
export function getGameTourSteps(
  context: GameTourContext,
  unavailableTargets: readonly GameTourTargetId[] = [],
): readonly GameTourStep[] {
  return GAME_TOUR_STEPS[context].filter(
    ({ target }) => !unavailableTargets.includes(target),
  );
}

export function shouldAutoStartGameTour({
  hasSeenTour,
  canAutoStart,
  stepCount,
}: {
  hasSeenTour: boolean;
  canAutoStart: boolean;
  stepCount: number;
}): boolean {
  return !hasSeenTour && canAutoStart && stepCount > 0;
}

// Tur pertama selalu tampil sebelum permainan berjalan, jadi boleh menutup layar.
// Putar ulang di konteks live tidak menahan klik agar Ronde atau sesi tetap bisa dimainkan.
export function isGameTourBlocking(
  context: GameTourContext,
  isReplay: boolean,
): boolean {
  return !isReplay || !LIVE_GAME_TOUR_CONTEXTS.has(context);
}

export function getNextGameTourStepIndex(
  currentIndex: number,
  stepCount: number,
): number | null {
  const nextIndex = currentIndex + 1;
  return nextIndex < stepCount ? nextIndex : null;
}

export function getPreviousGameTourStepIndex(
  currentIndex: number,
): number | null {
  return currentIndex > 0 ? currentIndex - 1 : null;
}

export function clampGameTourStepIndex(
  stepIndex: number,
  stepCount: number,
): number {
  return Math.min(Math.max(stepIndex, 0), Math.max(stepCount - 1, 0));
}
