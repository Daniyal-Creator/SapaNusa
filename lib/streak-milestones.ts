/** Tonggak Hari Beruntun yang dikejar di bar streak halaman Belajar. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100] as const;

const FINAL_STREAK_MILESTONE = 100;

/** Hari Beruntun minimum tiap tingkat lencana; tingkat 0 sudah dimiliki sejak awal. */
export const STREAK_TIER_REQUIREMENTS = [0, ...STREAK_MILESTONES] as const;

/** Tingkat lencana api: 0 sebelum tonggak pertama, naik satu di tiap tonggak yang tercapai. */
export type StreakTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type StreakMilestoneProgress = {
  tier: StreakTier;
  /** Tonggak terdekat yang belum tercapai, atau tonggak terakhir bila semua sudah lewat. */
  nextMilestone: number;
  isAllReached: boolean;
};

export function getStreakMilestoneProgress(
  streakDays: number,
): StreakMilestoneProgress {
  const nextMilestone = STREAK_MILESTONES.find(
    (milestone) => streakDays < milestone,
  );
  const reachedCount = STREAK_MILESTONES.filter(
    (milestone) => streakDays >= milestone,
  ).length;
  return {
    tier: reachedCount as StreakTier,
    nextMilestone: nextMilestone ?? FINAL_STREAK_MILESTONE,
    isAllReached: nextMilestone === undefined,
  };
}
