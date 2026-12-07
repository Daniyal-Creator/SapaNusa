import type { LanguageCode } from "@/lib/languages";

export const TUTOR_MODES = ["chat", "correct", "card"] as const;
export type TutorMode = (typeof TUTOR_MODES)[number];

// shortcut: topik dan kalimat pembuka tetap per mode; ganti dengan pilihan topik atau Kartu Roleplay dari database.
export const TUTOR_TOPICS: Record<TutorMode, string> = {
  chat: "sarapan pagi",
  correct: "memperkenalkan diri",
  card: "memesan makanan di warung",
};

export const OPENING_LINES: Record<LanguageCode, Record<TutorMode, string>> = {
  jv: {
    chat: "Sugeng enjing! Panjenengan sampun sarapan?",
    correct: "Mangga, kenalan rumiyin. Asmanipun sinten lan saking pundi?",
    card: "Sugeng rawuh ing warung! Badhe dhahar menapa?",
  },
  su: {
    chat: "Wilujeng enjing! Parantos sasarap?",
    correct: "Mangga wawanohan heula. Saha jenengan sareng ti mana?",
    card: "Wilujeng sumping di warung! Bade tuang naon?",
  },
};
