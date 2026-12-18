// Sumber acak disuntikkan agar perilaku yang bergantung pada keberuntungan bisa dites.
export type RandomSource = () => number;

export function shuffle<T>(items: readonly T[], random: RandomSource): T[] {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export type NumberRange = { min: number; max: number };

/** Angka acak merata di antara min dan max. */
export function pickInRange(range: NumberRange, random: RandomSource): number {
  return range.min + random() * (range.max - range.min);
}
