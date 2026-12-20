import type { SpeechRate } from "@/lib/validators/speech";

// Pemula mendengar Nusa sedikit lebih lambat agar mudah ditirukan; tombol "Pelan" selalu yang paling lambat.
// Flux menolak kecepatan di bawah 0,85 untuk Bahasa Indonesia, jadi itulah batas paling pelan.
const BEGINNER_MAX_LEVEL = 2;
const SLOW_SPEED = 0.85;
const BEGINNER_SPEED = 0.9;
const NATURAL_SPEED = 1;

export function getSpeechSpeed(rate: SpeechRate, level: number): number {
  if (rate === "slow") return SLOW_SPEED;
  return level <= BEGINNER_MAX_LEVEL ? BEGINNER_SPEED : NATURAL_SPEED;
}
