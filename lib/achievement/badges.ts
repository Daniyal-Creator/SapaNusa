export const BADGE_TIER_IDS = [
  "tunas",
  "penjelajah",
  "pencerita",
  "duta",
  "pusaka",
] as const;
export type BadgeTierId = (typeof BADGE_TIER_IDS)[number];

export type BadgeTier = {
  id: BadgeTierId;
  minXp: number;
};

// Lencana dihitung dari XP satu bahasa, jadi bahasa yang baru dipilih mulai lagi dari tingkat pertama.
export const BADGE_TIERS: readonly BadgeTier[] = [
  { id: "tunas", minXp: 100 },
  { id: "penjelajah", minXp: 500 },
  { id: "pencerita", minXp: 1500 },
  { id: "duta", minXp: 3000 },
  { id: "pusaka", minXp: 6000 },
];

/** Lencana tertinggi yang sudah diraih dengan XP bahasa ini, atau null bila belum ada. */
export function getBadgeTier(languageXp: number): BadgeTier | null {
  return BADGE_TIERS.filter(({ minXp }) => languageXp >= minXp).at(-1) ?? null;
}

/** Lencana tertinggi dari beberapa Bahasa Target, ditentukan oleh bahasa dengan XP terbanyak. */
export function getHighestBadgeTier(languageXps: number[]): BadgeTier | null {
  return getBadgeTier(Math.max(0, ...languageXps));
}

/** Lencana berikutnya yang belum diraih, atau null bila lencana tertinggi sudah didapat. */
export function getNextBadgeTier(languageXp: number): BadgeTier | null {
  return BADGE_TIERS.find(({ minXp }) => languageXp < minXp) ?? null;
}

/** Lencana baru bila XP tambahan melewati ambang tingkat berikutnya, selain itu null. */
export function getBadgeUpgrade(
  currentXp: number,
  earnedXp: number,
): BadgeTier | null {
  const tierBefore = getBadgeTier(currentXp);
  const tierAfter = getBadgeTier(currentXp + earnedXp);

  return tierAfter && tierAfter.id !== tierBefore?.id ? tierAfter : null;
}
