import type { FigureBounds } from "@/lib/game/gate-jump";
import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";

type JumpSheet = {
  src: string;
  /** Tubuh Nusa di frame terakhir (menghadap pemain), dalam piksel satu frame. */
  landingFigure: FigureBounds;
  /** Tubuh Nusa di gambar diam busana yang sama (480 x 630, rasio panggung maskot Ruang Tunggu). */
  stageFigure: FigureBounds;
};

type JumpOutfit = "jawa" | "sunda";

// Angka letak tubuh diukur dari gambarnya (lihat public/nusa/*/jump-gate-sheet.webp dan public/nusa/stills).
const JUMP_SHEETS: Record<JumpOutfit, JumpSheet> = {
  jawa: {
    src: "/nusa/jv/jump-gate-sheet.webp",
    landingFigure: {
      imageWidth: 309,
      imageHeight: 415,
      top: 26,
      bottom: 398,
      headX: 160.5,
    },
    stageFigure: {
      imageWidth: 480,
      imageHeight: 630,
      top: 41,
      bottom: 617,
      headX: 241,
    },
  },
  sunda: {
    src: "/nusa/su/jump-gate-sheet.webp",
    landingFigure: {
      imageWidth: 328,
      imageHeight: 436,
      top: 26,
      bottom: 430,
      headX: 164,
    },
    stageFigure: {
      imageWidth: 480,
      imageHeight: 630,
      top: 23,
      bottom: 614,
      headX: 224,
    },
  },
};

// Busana lain belum punya sprite lompatan, jadi memakai Nusa daerah bahasa yang dimainkan.
const LANGUAGE_JUMP_OUTFITS: Record<LanguageCode, JumpOutfit> = {
  jv: "jawa",
  su: "sunda",
};

export const GATE_ASSETS = {
  leftDoor: "/gerbang/kiri.webp",
  rightDoor: "/gerbang/kanan.webp",
} as const;

function isJumpOutfit(outfit: NusaOutfit): outfit is JumpOutfit {
  return outfit in JUMP_SHEETS;
}

/** Busana maskot ini punya sprite lompatan, jadi lompatannya bisa mendarat tepat di posisi maskot. */
export function canLandAsMascot(outfit: NusaOutfit): boolean {
  return isJumpOutfit(outfit);
}

/** Sprite busana maskot pemain bila ada, selain itu Nusa daerah bahasa yang dimainkan. */
export function pickJumpSheet(
  outfit: NusaOutfit | null,
  languageCode: LanguageCode,
): JumpSheet {
  return JUMP_SHEETS[
    outfit && isJumpOutfit(outfit)
      ? outfit
      : LANGUAGE_JUMP_OUTFITS[languageCode]
  ];
}

/** Gambar gerbang dan semua sprite lompatan, supaya bisa dimuat lebih dulu sebelum tombol diklik. */
export const GATE_IMAGES: readonly string[] = [
  GATE_ASSETS.leftDoor,
  GATE_ASSETS.rightDoor,
  ...Object.values(JUMP_SHEETS).map(({ src }) => src),
];
