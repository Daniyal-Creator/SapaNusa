import {
  Noto_Sans_Arabic,
  Noto_Sans_Balinese,
  Noto_Sans_Batak,
  Noto_Sans_Buginese,
  Noto_Sans_Javanese,
  Noto_Sans_Sundanese,
} from "next/font/google";
import type { ScriptFont } from "@/lib/map/regional-scripts";

// Font aksara daerah, dipakai bersama cuplikan aksara di peta landing dan papan nama bahasa.
// Tidak di-preload karena hanya dipakai setelah pengguna memilih bahasanya.
const javaneseFont = Noto_Sans_Javanese({
  subsets: ["javanese"],
  preload: false,
});
const sundaneseFont = Noto_Sans_Sundanese({
  subsets: ["sundanese"],
  preload: false,
});
const balineseFont = Noto_Sans_Balinese({
  subsets: ["balinese"],
  preload: false,
});
const batakFont = Noto_Sans_Batak({
  subsets: ["batak"],
  weight: "400",
  preload: false,
});
const bugineseFont = Noto_Sans_Buginese({
  subsets: ["buginese"],
  weight: "400",
  preload: false,
});
const arabicFont = Noto_Sans_Arabic({ subsets: ["arabic"], preload: false });

export const SCRIPT_FONT_CLASSES: Record<ScriptFont, string> = {
  javanese: javaneseFont.className,
  sundanese: sundaneseFont.className,
  balinese: balineseFont.className,
  batak: batakFont.className,
  buginese: bugineseFont.className,
  arabic: arabicFont.className,
};
