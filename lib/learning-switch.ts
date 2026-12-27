import type { LanguageCode } from "@/lib/languages";
import type { LearningMode } from "@/lib/learning-mode";

export type LearningSelection = {
  languageCode: LanguageCode;
  /** Kosong di halaman yang tidak punya pilihan mode, misalnya Main. */
  mode?: LearningMode;
};

export type LearningSwitchKind = "language" | "mode";

/** Pilihan yang baru berganti; pergantian bahasa didahulukan karena materi modenya ikut berganti. */
export function findLearningSwitch(
  previous: LearningSelection,
  current: LearningSelection,
): LearningSwitchKind | null {
  if (previous.languageCode !== current.languageCode) return "language";
  if (previous.mode !== current.mode) return "mode";
  return null;
}
