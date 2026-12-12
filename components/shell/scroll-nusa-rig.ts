import type { ScrollPose } from "@/lib/scroll-mascot";

export const SCROLL_NUSA_PARTS = [
  "tail",
  "body",
  "batik",
  "leg-left",
  "leg-right",
  "arm-left",
  "arm-right",
  "head",
  "motion",
] as const;
export type ScrollNusaPart = (typeof SCROLL_NUSA_PARTS)[number];

type ScrollNusaRig = {
  aspectRatio: string;
  // Lebar relatif terhadap pose Diam supaya ukuran kepala Nusa sama di semua pose.
  widthScale: number;
  parts: Partial<Record<ScrollNusaPart, string>>;
};

// Titik putar tiap potongan dihitung dari sisi potongan yang paling dekat ke badan (bahu, pinggul, leher).
export const SCROLL_NUSA_RIGS: Record<ScrollPose, ScrollNusaRig> = {
  idle: {
    aspectRatio: "1056 / 1490",
    widthScale: 1,
    parts: {
      tail: "29.9% 69.2%",
      body: "51.7% 69.2%",
      batik: "51.7% 69.2%",
      "leg-left": "47% 84.8%",
      "leg-right": "51.7% 84.2%",
      "arm-left": "49.1% 69.2%",
      "arm-right": "67.4% 59.6%",
      head: "51.7% 48.9%",
    },
  },
  falling: {
    aspectRatio: "1235 / 1274",
    widthScale: 1235 / 1056,
    parts: {
      tail: "50.4% 60.5%",
      body: "47.5% 60.5%",
      batik: "47.5% 60.5%",
      "leg-left": "24.7% 60.5%",
      "leg-right": "44.9% 78.6%",
      "arm-left": "45.8% 55.3%",
      "arm-right": "60.8% 59.4%",
      head: "47.5% 50.3%",
      motion: "40.6% 13.4%",
    },
  },
  climbing: {
    aspectRatio: "1056 / 1489",
    widthScale: 1,
    parts: {
      tail: "32.7% 66.8%",
      body: "56.6% 66.8%",
      batik: "56.6% 66.8%",
      "leg-left": "44.9% 82.4%",
      "leg-right": "64.4% 66.8%",
      "arm-left": "56.6% 58.2%",
      "arm-right": "62.4% 47.5%",
      head: "56.6% 45.3%",
    },
  },
};

export function getScrollNusaPartSrc(pose: ScrollPose, part: ScrollNusaPart) {
  return `/nusa/scroll/${pose}/${part}.webp`;
}

export function getScrollNusaMiniSrc(pose: ScrollPose) {
  return `/nusa/scroll/${pose}-mini.webp`;
}
