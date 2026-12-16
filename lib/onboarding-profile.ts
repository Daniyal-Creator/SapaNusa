import { shortenRegencyName, type NamedFluency } from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import {
  SPOKEN_LANGUAGE_NAMES,
  type OtherLanguage,
  type SpokenLanguage,
} from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.profile;
const fluencyLabels = UI_TEXT.onboarding.spoken.fluency;

export type ProfileRowKey = "origin" | "known" | "target";

/** Satu baris kartu Profil bahasamu; value null berarti belum diisi. */
export type ProfileRow = {
  key: ProfileRowKey;
  label: string;
  value: string | null;
};

export type LanguageProfileDraft = {
  province: string;
  regency: string;
  knownLanguages: NamedFluency[];
  targetLanguageName: string | null;
};

// Bahasa pilihan dan bahasa Lainnya digabung supaya semua bahasa yang dikuasai terhitung.
export function listKnownLanguages(
  spoken: SpokenLanguage[],
  other: OtherLanguage[],
): NamedFluency[] {
  return [
    ...spoken.map(({ code, fluency }) => ({
      name: SPOKEN_LANGUAGE_NAMES[code],
      fluency,
    })),
    ...other,
  ];
}

export function buildLanguageProfile(
  draft: LanguageProfileDraft,
): ProfileRow[] {
  return [
    { key: "origin", label: text.origin, value: describeOriginPlace(draft) },
    {
      key: "known",
      label: text.known,
      value: describeKnown(draft.knownLanguages),
    },
    { key: "target", label: text.target, value: draft.targetLanguageName },
  ];
}

/** "Bandung, Jawa Barat"; null bila provinsi belum dipilih. */
export function describeOriginPlace({
  province,
  regency,
}: {
  province: string;
  regency: string;
}): string | null {
  if (!province) return null;
  if (!regency) return province;
  return text.place(shortenRegencyName(regency), province);
}

function describeKnown(languages: NamedFluency[]) {
  if (languages.length === 0) return null;
  return languages
    .map(({ name, fluency }) =>
      text.languageWithFluency(name, fluencyLabels[fluency]),
    )
    .join(", ");
}

/** Kalimat yang dibacakan Nusa di layar selesai; baris yang belum diisi dilewati. */
export function buildProfileSpeech(rows: ProfileRow[]): string {
  const lines = rows.flatMap(({ label, value }) =>
    value ? [text.speechLine(label, value)] : [],
  );
  return [text.speechIntro, ...lines, text.speechOutro].join(" ");
}
