import { useState } from "react";
import type { Speaker } from "@/lib/adapters/call";
import { transcribeAudio } from "@/lib/adapters/transcription";
import { fitTranscriptionHint } from "@/lib/speech/transcription-hint";
import {
  correctWithTutor,
  recentHistory,
  replyFromTutor,
  type TutorTurn,
} from "@/lib/adapters/tutor";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import type { TranscriptLine } from "./use-roleplay-session";
import { useRecorder } from "./use-recorder";

const SOLO_MODE = "card";

type UseSoloPartnerOptions = {
  card: RoleplayCard;
  languageCode: LanguageCode;
  lines: TranscriptLine[];
  isActive: boolean;
  onLine: (speaker: Speaker, text: string) => void;
  onCorrection: (correction: Correction) => void;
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
  lines,
  isActive,
  onLine,
  onCorrection,
}: UseSoloPartnerOptions) {
  const [isReplying, setIsReplying] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [hasReplyFailed, setHasReplyFailed] = useState(false);
  const [hasTranscriptionFailed, setHasTranscriptionFailed] = useState(false);
  const recorder = useRecorder(transcribeAndSend);

  async function countMistakes(sentence: string) {
    try {
      const correction = await correctWithTutor({ sentence, languageCode });
      onCorrection(correction);
    } catch {
      // Koreksi yang gagal hanya tidak menambah lencana; percakapan tetap berjalan.
    }
  }

  async function reply(history: TutorTurn[]) {
    setHasReplyFailed(false);
    let text = "";
    try {
      for await (const chunk of replyFromTutor({
        mode: SOLO_MODE,
        languageCode,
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
      const text = await transcribeAudio({
        audio,
        languageCode,
        hint: fitTranscriptionHint([
          ...card.goals.map(({ keyPhrase }) => keyPhrase),
          ...card.exampleLines,
        ]),
      });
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
