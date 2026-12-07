import type { LanguageCode } from "@/lib/languages";
import { hasSimulationFlag } from "./simulation-flags";

export type SpeechRate = "normal" | "slow";

export type SpeechRequest = {
  text: string;
  languageCode: LanguageCode;
  rate: SpeechRate;
};

// Antarmuka sama dengan versi akhir (Azure TTS lewat /api/tts), jadi tampilan tidak berubah saat adaptor diganti.
export type SpeechSynthesizer = (request: SpeechRequest) => Promise<void>;

const PLAYBACK_MS: Record<SpeechRate, number> = { normal: 900, slow: 1_500 };
const FAILURE_PARAM = "suara";
const FAILURE_VALUE = "gagal";

function wait(durationMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, durationMs));
}

// shortcut: belum ada bunyi, hanya menunggu selama pemutaran. Tambahkan ?suara=gagal di URL untuk mencoba jalur gagal, hapus saat Azure TTS dipasang.
export const simulatedSpeech: SpeechSynthesizer = async ({ rate }) => {
  await wait(PLAYBACK_MS[rate]);

  if (hasSimulationFlag(FAILURE_PARAM, FAILURE_VALUE)) {
    throw new Error("Suara simulasi gagal diputar.");
  }
};
