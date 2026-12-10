export type ScriptFont =
  "javanese" | "sundanese" | "balinese" | "batak" | "buginese" | "arabic";

export type RegionalScript = {
  name: string;
  text: string;
  latin: string;
  font: ScriptFont;
  direction: "ltr" | "rtl";
};

// Hanya aksara yang sudah ada di Unicode dan punya font Noto; bahasa lain tampil tanpa cuplikan aksara.
const REGIONAL_SCRIPTS: Record<string, RegionalScript> = {
  jv: {
    name: "Hanacaraka",
    text: "ꦱꦸꦒꦼꦁꦫꦮꦸꦃ",
    latin: "Sugeng rawuh",
    font: "javanese",
    direction: "ltr",
  },
  su: {
    name: "Sunda",
    text: "ᮝᮤᮜᮥᮏᮨᮀ ᮞᮥᮙ᮪ᮕᮤᮀ",
    latin: "Wilujeng sumping",
    font: "sundanese",
    direction: "ltr",
  },
  ban: {
    name: "Bali",
    text: "ᬭᬳᬚᭂᬂ",
    latin: "Rahajeng",
    font: "balinese",
    direction: "ltr",
  },
  btk: {
    name: "Surat Batak",
    text: "ᯂᯬᯒᯘ᯲",
    latin: "Horas",
    font: "batak",
    direction: "ltr",
  },
  bug: {
    name: "Lontara",
    text: "ᨕᨁ ᨀᨑᨙᨅ",
    latin: "Aga kareba",
    font: "buginese",
    direction: "ltr",
  },
  msy: {
    name: "Jawi",
    text: "اڤ خبر",
    latin: "Apa khabar",
    font: "arabic",
    direction: "rtl",
  },
};

export function findRegionalScript(
  languageCode: string,
): RegionalScript | null {
  return REGIONAL_SCRIPTS[languageCode] ?? null;
}
