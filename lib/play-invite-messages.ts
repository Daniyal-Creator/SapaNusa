import type { LanguageCode } from "@/lib/languages";

export type PresetMessage = {
  id: string;
  text: string;
  indonesianMeaning: string;
};

// Materi di kode (ADR 0001). Draf: perlu dicek penutur asli sebelum lomba.
export const PRESET_MESSAGES: Record<LanguageCode, PresetMessage[]> = {
  jv: [
    {
      id: "jv-ayo-dolanan",
      text: "Ayo dolanan bareng!",
      indonesianMeaning: "Ayo main bareng!",
    },
    {
      id: "jv-sapa-wani",
      text: "Sapa sing wani tandhing?",
      indonesianMeaning: "Siapa yang berani tanding?",
    },
    {
      id: "jv-sinau-bareng",
      text: "Ayo sinau basa Jawa bareng!",
      indonesianMeaning: "Ayo belajar bahasa Jawa bareng!",
    },
  ],
  su: [
    {
      id: "su-hayu-ulin",
      text: "Hayu urang ulin babarengan!",
      indonesianMeaning: "Ayo kita main bareng!",
    },
    {
      id: "su-saha-wani",
      text: "Saha nu wani tanding?",
      indonesianMeaning: "Siapa yang berani tanding?",
    },
    {
      id: "su-diajar-bareng",
      text: "Hayu diajar basa Sunda bareng!",
      indonesianMeaning: "Ayo belajar bahasa Sunda bareng!",
    },
  ],
};

export function findPresetMessage(
  languageCode: LanguageCode,
  messageId: string,
): PresetMessage | undefined {
  return PRESET_MESSAGES[languageCode].find(({ id }) => id === messageId);
}

export function defaultPresetMessageId(languageCode: LanguageCode): string {
  return PRESET_MESSAGES[languageCode][0].id;
}
