import type { LanguageCode } from "@/lib/languages";
import { compareTranscript } from "@/lib/speech/compare";
import { hasSimulationFlag } from "./simulation-flags";

export type TranscriptionRequest = {
  audio: Blob;
  languageCode: LanguageCode;
  // Kalimat target bila ada. Deepgram memakainya sebagai kata kunci, simulasi memakainya untuk meniru hasil dengar.
  expectedText?: string;
};

// Antarmuka sama dengan versi Deepgram (/api/transcribe): audio masuk, teks hasil dengar keluar.
export type Transcriber = (request: TranscriptionRequest) => Promise<string>;

const TRANSCRIPTION_MS = 900;
const FAILURE_FLAG = { name: "transkripsi", value: "gagal" };
const ALWAYS_WRONG_FLAG = { name: "ucapan", value: "salah" };

// Dipakai saat bicara bebas tanpa kalimat target, sengaja memuat kata ngoko/loma agar koreksi terlihat.
const SIMULATED_FREE_SPEECH: Record<LanguageCode, string> = {
  jv: "Sampun, aku sampun mangan sega goreng.",
  su: "Atos, aing atos dahar sangu goreng.",
};

function wait(durationMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, durationMs));
}

// Menghilangkan kata dari belakang sampai ucapan pasti di bawah ambang lulus.
function dropLastWordsUntilFailing(sentence: string) {
  const words = sentence.split(" ");

  for (let heardCount = words.length - 1; heardCount > 0; heardCount -= 1) {
    const heard = words.slice(0, heardCount).join(" ");
    if (!compareTranscript(sentence, heard).passed) return heard;
  }
  return "";
}

// shortcut: simulasi tidak mendengarkan audio. Percobaan pertama selalu kurang satu kata, berikutnya benar.
// ?ucapan=salah membuat semua percobaan kurang, ?transkripsi=gagal membuat transkripsi gagal. Hapus saat Deepgram dipasang.
export function createSimulatedTranscriber(): Transcriber {
  let successfulCalls = 0;

  return async ({ expectedText, languageCode }) => {
    await wait(TRANSCRIPTION_MS);
    if (hasSimulationFlag(FAILURE_FLAG.name, FAILURE_FLAG.value)) {
      throw new Error("Transkripsi simulasi gagal.");
    }
    if (!expectedText) return SIMULATED_FREE_SPEECH[languageCode];

    successfulCalls += 1;
    const isImperfect =
      successfulCalls === 1 ||
      hasSimulationFlag(ALWAYS_WRONG_FLAG.name, ALWAYS_WRONG_FLAG.value);

    return isImperfect ? dropLastWordsUntilFailing(expectedText) : expectedText;
  };
}
