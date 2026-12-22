import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";
import { MIN_AI_PRACTICE_TASKS } from "@/lib/xp";
import type { NusaExpression } from "./practice-session";
import type { NusaFlourish } from "./tutor-turn";

export type PracticeMascot = { pose: NusaPose; cue?: NusaCue };

const EXPRESSION_MASCOTS: Record<NusaExpression, PracticeMascot> = {
  neutral: { pose: "calm" },
  listening: { pose: "asking" },
  thinking: { pose: "calm", cue: "think" },
  proud: { pose: "delighted", cue: "nod" },
  encouraging: { pose: "thumbs-up" },
};

const FLOURISH_POSES: Record<Exclude<NusaFlourish, "none">, NusaPose> = {
  laugh: "happy",
  wink: "happy",
  surprised: "surprised",
};

// Ekspresi utama dari mesin sesi; sentuhan dari AI hanya berlaku saat Nusa tidak sedang mendengar atau berpikir.
export function getPracticeMascot(
  expression: NusaExpression,
  flourish: NusaFlourish,
): PracticeMascot {
  const isAttentive = expression === "listening" || expression === "thinking";
  if (flourish === "none" || isAttentive) return EXPRESSION_MASCOTS[expression];
  return { pose: FLOURISH_POSES[flourish] };
}

// Di Laporan Koreksi Nusa bersorak bila sesi dapat XP, dan tetap menyemangati bila belum.
export function getSummaryPose(completedTasks: number): NusaPose {
  return completedTasks >= MIN_AI_PRACTICE_TASKS ? "cheer" : "thumbs-up";
}
