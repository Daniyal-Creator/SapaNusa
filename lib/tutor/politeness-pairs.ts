import type { LanguageCode } from "@/lib/languages";

export type PolitenessPair = { casual: string; polite: string };

// Acuan ragam halus agar model tidak keliru arah saat mengoreksi Tingkat Tutur.
// shortcut: daftar disusun tim tanpa penutur asli; cek dengan penutur Jawa dan Sunda sebelum penjurian.
export const POLITENESS_PAIRS: Record<LanguageCode, PolitenessPair[]> = {
  jv: [
    { casual: "aku", polite: "kula" },
    { casual: "kowe", polite: "panjenengan" },
    { casual: "wis", polite: "sampun" },
    { casual: "arep", polite: "badhe" },
    { casual: "ora", polite: "mboten" },
    { casual: "iya", polite: "inggih" },
    { casual: "apa", polite: "menapa" },
    { casual: "mangan", polite: "nedha (diri sendiri), dhahar (orang lain)" },
    { casual: "ngombe", polite: "ngunjuk" },
    { casual: "sega", polite: "sekul" },
    { casual: "endhog", polite: "tigan" },
    { casual: "banyu", polite: "toya" },
    { casual: "omah", polite: "griya" },
    { casual: "karo", polite: "kaliyan" },
    { casual: "saka", polite: "saking" },
  ],
  su: [
    { casual: "aing, urang", polite: "abdi" },
    { casual: "maneh", polite: "anjeun" },
    { casual: "geus", polite: "parantos" },
    { casual: "rek, arek", polite: "bade" },
    { casual: "enya", polite: "muhun" },
    { casual: "dahar", polite: "neda (diri sendiri), tuang (orang lain)" },
    { casual: "imah", polite: "bumi" },
    { casual: "indit", polite: "angkat" },
    { casual: "datang", polite: "sumping" },
  ],
};
