const HASH_MULTIPLIER = 31;
const UINT32_RANGE = 2 ** 32;

function hashSeed(seed: string): number {
  let hash = 0;
  for (const character of seed) {
    hash = (Math.imul(hash, HASH_MULTIPLIER) + character.charCodeAt(0)) >>> 0;
  }
  return hash;
}

// Mulberry32: acakan yang sama untuk seed yang sama, jadi soal yang dirender server dan klien tidak berbeda.
function createRandom(seed: string) {
  let state = hashSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / UINT32_RANGE;
  };
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const random = createRandom(seed);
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
