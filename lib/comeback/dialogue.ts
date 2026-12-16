/** Urutan sapaan Nusa: mendongak dari buku, menutup buku, mengajak, lalu menemani lanjut belajar. */
export const COMEBACK_STEPS = [
  "look-up",
  "close-book",
  "invite",
  "accompany",
] as const;

export type ComebackStep = (typeof COMEBACK_STEPS)[number];

export const FIRST_COMEBACK_STEP: ComebackStep = COMEBACK_STEPS[0];

export const COMEBACK_POSES: Record<ComebackStep, string> = {
  "look-up": "mendongak",
  "close-book": "menutup-buku",
  invite: "mengajak",
  accompany: "yuk-lanjut",
};

// Jeda setelah kalimat selesai diketik, supaya sempat terbaca sebelum Nusa lanjut bicara.
export const COMEBACK_READ_PAUSE_MS = 1500;

/** Langkah berikutnya; null berarti Nusa sudah di kalimat terakhir dan menunggu pengguna. */
export function getNextComebackStep(step: ComebackStep): ComebackStep | null {
  return COMEBACK_STEPS[COMEBACK_STEPS.indexOf(step) + 1] ?? null;
}

export function getComebackStepNumber(step: ComebackStep): number {
  return COMEBACK_STEPS.indexOf(step) + 1;
}
