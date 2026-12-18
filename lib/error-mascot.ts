import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";

export type ErrorBubbleIndex = 0 | 1 | 2;

export type ErrorMascotReaction = {
  pose: NusaPose;
  cue: NusaCue;
  bubbleIndex: ErrorBubbleIndex;
};

const ERROR_REACTIONS: readonly ErrorMascotReaction[] = [
  { pose: "confused", cue: "think", bubbleIndex: 0 },
  { pose: "asking", cue: "nod", bubbleIndex: 1 },
  { pose: "greeting", cue: "think", bubbleIndex: 2 },
];

export const ERROR_TALK_DURATION_MS = 1400;

export function getErrorMascotReaction(tapCount: number): ErrorMascotReaction {
  const safeCount = Math.max(0, Math.floor(tapCount));
  return ERROR_REACTIONS[safeCount % ERROR_REACTIONS.length];
}

export function getErrorHomeHref(inAppShell: boolean): "/belajar" | "/" {
  return inAppShell ? "/belajar" : "/";
}
