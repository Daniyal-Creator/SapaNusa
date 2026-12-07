import { useState } from "react";
import type { Speaker } from "@/lib/adapters/call";
import { createSimulatedTranscriber } from "@/lib/adapters/transcription";
import {
  recentHistory,
  simulatedCorrector,
  simulatedReplier,
  type Corrector,
  type TutorReplier,
  type TutorTurn,
} from "@/lib/adapters/tutor";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";
import type { TranscriptLine } from "./use-roleplay-session";
import { useRecorder } from "./use-recorder";

const SOLO_MODE = "card";

type UseSoloPartnerOptions = {
  card: RoleplayCard;
  languageCode: LanguageCode;
  level: number;
  lines: TranscriptLine[];
  isActive: boolean;
  onLine: (speaker: Speaker, text: string) => void;
  onCorrections: (count: number) => void;
  replier?: TutorReplier;
  corrector?: Corrector;
};

function toTurns(lines: TranscriptLine[]): TutorTurn[] {
  return lines.map(({ speaker, text }) => ({
    role: speaker === "self" ? "learner" : "tutor",
    text,
  }));
}

// Nusa memerankan peran B lewat adaptor balasan yang sama dengan Latihan Bicara dengan AI (tech-spec 6.4).
export function useSoloPartner({
  card,
  languageCode,
  level,
  lines,
  isActive,
  onLine,
  onCorrections,
  replier = simulatedReplier,
  corrector = simulatedCorrector,
}: UseSoloPartnerOptions) {
  const [isReplying, setIsReplying] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [hasReplyFailed, setHasReplyFailed] = useState(false);
  const [hasTranscriptionFailed, setHasTranscriptionFailed] = useState(false);
  const [transcribe] = useState(createSimulatedTranscriber);
  const recorder = useRecorder(transcribeAndSend);

  async function countMistakes(sentence: string) {
    try {
      const correction = await corrector({
        sentence,
        languageCode,
        mode: SOLO_MODE,
      });
      onCorrections(correction.mistakes.length);
    } catch {
      // Koreksi yang gagal hanya tidak menambah lencana; percakapan tetap berjalan.
    }
  }

  async function reply(history: TutorTurn[]) {
    setHasReplyFailed(false);
    let text = "";
    try {
      for await (const chunk of replier({
        mode: SOLO_MODE,
        languageCode,
        level,
        topic: card.situation,
        history: recentHistory(history),
      })) {
        text += chunk;
      }
      onLine("partner", text.trim());
    } catch {
      setHasReplyFailed(true);
    }
  }

  async function send(input: string) {
    const sentence = input.trim();
    if (!sentence || isReplying || !isActive) return;
    onLine("self", sentence);
    setIsReplying(true);
    await Promise.all([
      countMistakes(sentence),
      reply([...toTurns(lines), { role: "learner", text: sentence }]),
    ]);
    setIsReplying(false);
  }

  async function transcribeAndSend(audio: Blob) {
    setIsTranscribing(true);
    setHasTranscriptionFailed(false);
    try {
      const text = await transcribe({ audio, languageCode });
      setIsTranscribing(false);
      await send(text);
    } catch {
      setIsTranscribing(false);
      setHasTranscriptionFailed(true);
    }
  }

  return {
    send,
    recorder,
    isBusy: isReplying || isTranscribing,
    isPartnerSpeaking: isReplying,
    hasReplyFailed,
    hasTranscriptionFailed,
  };
}
