export const BASE_LEVEL_GAP = 2;
export const EXPANDED_LEVEL_GAP = 5;
export const EXPANSION_OFFER_MS = 30_000;

const MIN_LEVEL = 1;

export type LevelRange = { min: number; max: number };

export function getLevelGap(
  isExpanded: boolean,
): typeof BASE_LEVEL_GAP | typeof EXPANDED_LEVEL_GAP {
  return isExpanded ? EXPANDED_LEVEL_GAP : BASE_LEVEL_GAP;
}

export function getLevelRange(level: number, isExpanded: boolean): LevelRange {
  const gap = getLevelGap(isExpanded);
  return { min: Math.max(MIN_LEVEL, level - gap), max: level + gap };
}

export type QueuedSearch = { level: number; maxLevelGap: number };

// Selisih Level harus diterima kedua pemain: perluasan hanya berlaku bagi yang sudah menyetujuinya.
export function canBeMatched(own: QueuedSearch, other: QueuedSearch): boolean {
  return (
    Math.abs(own.level - other.level) <=
    Math.min(own.maxLevelGap, other.maxLevelGap)
  );
}

type ExpansionOfferInput = {
  elapsedMs: number;
  isExpanded: boolean;
  // Pemain yang memilih "Tetap menunggu" tidak ditawari lagi.
  hasAnsweredOffer: boolean;
};

// Perluasan hanya berlaku bila pemain setuju, jadi tawaran muncul sekali setelah 30 detik.
export function shouldOfferExpansion({
  elapsedMs,
  isExpanded,
  hasAnsweredOffer,
}: ExpansionOfferInput): boolean {
  return elapsedMs >= EXPANSION_OFFER_MS && !isExpanded && !hasAnsweredOffer;
}
