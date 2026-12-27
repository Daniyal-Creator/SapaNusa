import { getUnitTheme, type UnitTheme } from "@/lib/unit-theme";

export const UNIT_TEST_MEDAL_IDS = [
  "salam",
  "keluarga",
  "makanan",
  "batik",
  "nglegena",
  "sandhangan-swara",
  "sandhangan-panyigeg",
  "pasangan",
  "angka-jawa",
  "aksara-swara",
  "aksara-ngalagena",
  "rarangken",
  "angka-sunda",
] as const;
export type UnitTestMedalId = (typeof UNIT_TEST_MEDAL_IDS)[number];

const THEME_MEDALS: Record<UnitTheme, UnitTestMedalId> = {
  greeting: "salam",
  family: "keluarga",
  food: "makanan",
  pattern: "batik",
};

// Unit Aksara dikenali dari judul lengkapnya, karena tema umum tidak membedakan jenis aksaranya.
const AKSARA_UNIT_MEDALS: ReadonlyMap<string, UnitTestMedalId> = new Map([
  ["Aksara Nglegena", "nglegena"],
  ["Sandhangan Swara", "sandhangan-swara"],
  ["Sandhangan Panyigeg", "sandhangan-panyigeg"],
  ["Pasangan", "pasangan"],
  ["Angka Jawa", "angka-jawa"],
  ["Aksara Swara", "aksara-swara"],
  ["Aksara Ngalagena", "aksara-ngalagena"],
  ["Rarangkén", "rarangken"],
  ["Angka Sunda", "angka-sunda"],
]);

/** Medali yang gambarnya sesuai materi unit; unit yang belum dikenal memakai medali batik. */
export function getUnitTestMedalId(unitTitle: string): UnitTestMedalId {
  return (
    AKSARA_UNIT_MEDALS.get(unitTitle) ?? THEME_MEDALS[getUnitTheme(unitTitle)]
  );
}

export function getUnitTestMedalImage(medalId: UnitTestMedalId): string {
  return `/images/lencana/tes-unit-natural-${medalId}.webp`;
}
