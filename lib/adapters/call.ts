import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";

export type Speaker = "self" | "partner";

export type CallEvent =
  | { type: "speaking"; speaker: Speaker; isSpeaking: boolean }
  | { type: "transcript"; speaker: Speaker; text: string }
  // Hanya jumlah: rincian koreksi baru dibaca di Laporan Koreksi (tech-spec 6.4).
  | { type: "corrections"; addedCount: number };

export type CallConnection = {
  setMicOn: (isOn: boolean) => void;
  leave: () => void;
};

// Antarmuka sama dengan versi akhir: LiveKit untuk suara, transkrip per potongan 15 detik lewat Realtime.
export type CallJoiner = (
  request: { card: RoleplayCard; languageCode: LanguageCode },
  onEvent: (event: CallEvent) => void,
) => CallConnection;

const SPEAKING_MS = 1_500;
const BETWEEN_TURNS_MS = 700;
const MIC_OFF_POLL_MS = 500;
// Jeda setelah giliran pertama sengaja melewati batas diam agar Peringatan "Giliranmu bicara" terlihat.
const SILENT_PAUSE_MS = 22_000;
const SILENT_PAUSE_AFTER_TURN = 1;
const CORRECTIONS_PER_OWN_LINE = [2, 1, 0];

const SIMULATED_PARTNER_LINES: Record<LanguageCode, string[]> = {
  jv: ["Nggih, mangga. Wonten menapa?", "Saged, mangga kemawon.", "Sami-sami."],
  su: ["Mangga, aya naon?", "Kénging, mangga.", "Sami-sami."],
};

function wait(durationMs: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, durationMs));
}

// shortcut: percakapan berjalan dari contoh kalimat kartu dan balasan tetap; giliran pemain menunggu selama mikrofon mati. Hapus saat LiveKit dan transkrip Deepgram dipasang.
export const simulatedCall: CallJoiner = ({ card, languageCode }, onEvent) => {
  let isMicOn = true;
  let hasLeft = false;
  // Event setelah keluar dibuang, misalnya saat React menutup lalu membuka ulang panggilan di mode dev.
  const emit = (event: CallEvent) => {
    if (!hasLeft) onEvent(event);
  };

  async function speak(speaker: Speaker, text: string) {
    emit({ type: "speaking", speaker, isSpeaking: true });
    await wait(SPEAKING_MS);
    if (hasLeft) return;
    emit({ type: "speaking", speaker, isSpeaking: false });
    emit({ type: "transcript", speaker, text });
  }

  async function run() {
    const partnerLines = SIMULATED_PARTNER_LINES[languageCode];
    for (const [turn, ownLine] of card.exampleLines.entries()) {
      while (!isMicOn && !hasLeft) await wait(MIC_OFF_POLL_MS);
      if (hasLeft) return;
      await speak("self", ownLine);
      const addedCount = CORRECTIONS_PER_OWN_LINE[turn] ?? 0;
      if (addedCount > 0) emit({ type: "corrections", addedCount });

      await wait(BETWEEN_TURNS_MS);
      if (hasLeft) return;
      await speak("partner", partnerLines[turn % partnerLines.length]);
      await wait(
        turn === SILENT_PAUSE_AFTER_TURN - 1
          ? SILENT_PAUSE_MS
          : BETWEEN_TURNS_MS,
      );
    }
  }

  void run();
  return {
    setMicOn: (isOn) => {
      isMicOn = isOn;
    },
    leave: () => {
      hasLeft = true;
    },
  };
};
