import { z } from "zod";
import type { Unit } from "@/lib/db/learning";

export const GAME_KINDS = ["duel", "roleplay"] as const;
export const gameKindSchema = z.enum(GAME_KINDS);
export type GameKind = z.infer<typeof gameKindSchema>;

// Jumlah Pelajaran selesai pada Bahasa Target yang sama sebelum game terbuka.
export const REQUIRED_COMPLETED_LESSONS: Record<GameKind, number> = {
  duel: 2,
  roleplay: 3,
};

export function countCompletedLessons(units: Unit[]): number {
  return units
    .flatMap((unit) => unit.lessons)
    .filter((lesson) => lesson.isCompleted).length;
}

export function isGameUnlocked(
  game: GameKind,
  completedLessonCount: number,
): boolean {
  return completedLessonCount >= REQUIRED_COMPLETED_LESSONS[game];
}
