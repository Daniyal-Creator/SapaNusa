import { getLevelMinXp } from "@/lib/xp";
import type { Achievement } from "./achievements";
import { BADGE_TIERS } from "./badges";

// Level tidak punya batas atas; Level 15 (5.950 XP) dipilih karena hampir sejajar dengan lencana tertinggi (6.000 XP).
export const ROADMAP_MAX_LEVEL = 15;

export type RoadmapStatus = "earned" | "next" | "locked";

export type RoadmapItem = {
  achievement: Achievement;
  minXp: number;
  status: RoadmapStatus;
  xpNeeded: number;
};

export type AchievementRoadmap = {
  badges: RoadmapItem[];
  levels: RoadmapItem[];
};

type RoadmapMilestone = {
  achievement: Achievement;
  minXp: number;
};

/** Seluruh lencana dan Level yang bisa diraih di satu bahasa, urut dari yang terendah. */
export function getAchievementRoadmap(languageXp: number): AchievementRoadmap {
  const badges = BADGE_TIERS.map(({ id, minXp }) => ({
    achievement: { kind: "badge" as const, tierId: id },
    minXp,
  }));
  const levels = Array.from({ length: ROADMAP_MAX_LEVEL }, (_, index) => {
    const level = index + 1;
    return {
      achievement: { kind: "level" as const, level },
      minXp: getLevelMinXp(level),
    };
  });

  return {
    badges: toRoadmapItems(badges, languageXp),
    levels: toRoadmapItems(levels, languageXp),
  };
}

// Hanya pencapaian pertama yang belum diraih yang ditandai "next", agar sisa XP ditampilkan satu kali saja.
function toRoadmapItems(
  milestones: RoadmapMilestone[],
  languageXp: number,
): RoadmapItem[] {
  const nextIndex = milestones.findIndex(({ minXp }) => languageXp < minXp);

  return milestones.map(({ achievement, minXp }, index) => ({
    achievement,
    minXp,
    status: getRoadmapStatus(index, nextIndex),
    xpNeeded: Math.max(0, minXp - languageXp),
  }));
}

function getRoadmapStatus(index: number, nextIndex: number): RoadmapStatus {
  if (nextIndex === -1 || index < nextIndex) return "earned";
  return index === nextIndex ? "next" : "locked";
}
