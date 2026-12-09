import type { RoleplayCard } from "@/lib/db/roleplay-cards";

// Prompt Whisper di Groq dibatasi 224 token; petunjuk sepanjang ini masih muat.
export const MAX_TRANSCRIPTION_HINT_CHARACTERS = 400;

// Petunjuk berisi kalimat yang kemungkinan diucapkan, diurutkan dari yang terpenting.
// Frasa yang tidak muat dilewati utuh agar tidak ada kata terpotong.
export function fitTranscriptionHint(phrases: string[]): string {
  let hint = "";
  for (const phrase of phrases) {
    const joined = hint ? `${hint} ${phrase}` : phrase;
    if (joined.length <= MAX_TRANSCRIPTION_HINT_CHARACTERS) hint = joined;
  }
  return hint || (phrases[0] ?? "").slice(0, MAX_TRANSCRIPTION_HINT_CHARACTERS);
}

// Di Ruang Peran, kalimat yang kemungkinan diucapkan adalah frasa kunci dan contoh kalimat kartu.
export function cardTranscriptionHint(
  card: Pick<RoleplayCard, "goals" | "exampleLines">,
): string {
  return fitTranscriptionHint([
    ...card.goals.map(({ keyPhrase }) => keyPhrase),
    ...card.exampleLines,
  ]);
}
