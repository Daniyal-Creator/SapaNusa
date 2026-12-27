// Di halaman fokus (pelajaran, duel, demo duel, sesi Ruang Peran, Latihan AI) ada timer atau tombol tetap di bawah,
// jadi Nusa disembunyikan dan scrollbar bawaan dipakai lagi supaya tidak mengganggu.
const FOCUS_ROUTES = [
  /^\/belajar\/[^/]+\/[^/]+\/?$/,
  /^\/main\/adu-kosakata\/[^/]+\/?$/,
  /^\/coba-adu-kosakata\/?$/,
  /^\/main\/ruang-peran\/[^/]+\/?$/,
  /^\/latihan-ai\/?$/,
];

// Halaman yang sudah punya Nusa sendiri (pemandu onboarding, penjelas Kebijakan Privasi, pengantar undangan), supaya tidak muncul dua Nusa sekaligus.
const OWN_MASCOT_ROUTES = [
  /^\/onboarding\/?$/,
  /^\/kebijakan-privasi\/?$/,
  /^\/undangan\/[^/]+\/?$/,
];
const HIDDEN_ROUTES = [...FOCUS_ROUTES, ...OWN_MASCOT_ROUTES];

// Halaman yang punya bar tetap di bawah layar sebelum lebar desktop (navigasi dashboard, tombol laporan).
const BOTTOM_BAR_ROUTES = [
  /^\/(belajar|main|profil)\/?$/,
  /^\/main\/ruang-peran\/[^/]+\/laporan\/?$/,
];

export type ScrollNusaPlacement = "hidden" | "above-bottom-bar" | "default";

export function getScrollNusaPlacement(pathname: string): ScrollNusaPlacement {
  if (HIDDEN_ROUTES.some((route) => route.test(pathname))) return "hidden";
  if (BOTTOM_BAR_ROUTES.some((route) => route.test(pathname))) {
    return "above-bottom-bar";
  }
  return "default";
}

// Pasang pada area yang butuh ruang penuh (misalnya peta): Nusa menghilang bila pengguna berdiam di sana.
export const SCROLL_NUSA_HIDE_ZONE = { "data-scroll-nusa-hide": "" } as const;
export const SCROLL_NUSA_HIDE_ZONE_SELECTOR = "[data-scroll-nusa-hide]";
