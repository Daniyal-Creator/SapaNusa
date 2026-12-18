import { z } from "zod";
import type { Unit } from "@/lib/db/learning";

export const GAME_KINDS = ["duel", "roleplay"] as const;
export const gameKindSchema = z.enum(GAME_KINDS);
export type GameKind = z.infer<typeof gameKindSchema>;

// Jumlah Unit selesai pada Bahasa Target yang sama sebelum game terbuka.
export const REQUIRED_COMPLETED_UNITS: Record<GameKind, number> = {
  duel: 1,
  roleplay: 2,
};

export function countCompletedUnits(units: Unit[]): number {
  return units.filter((unit) =>
    unit.lessons.every((lesson) => lesson.isCompleted),
  ).length;
}

export function isGameUnlocked(
  game: GameKind,
  completedUnitCount: number,
): boolean {
  return completedUnitCount >= REQUIRED_COMPLETED_UNITS[game];
}
