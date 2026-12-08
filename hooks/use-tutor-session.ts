import { useRef, useState } from "react";
import {
  correctWithTutor,
  recentHistory,
  replyFromTutor,
  type TutorTurn,
} from "@/lib/adapters/tutor";
import { transcribeAudio } from "@/lib/adapters/transcription";
import { fitTranscriptionHint } from "@/lib/speech/transcription-hint";
import type { LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { OPENING_LINES, TUTOR_TOPICS, type TutorMode } from "@/lib/tutor/modes";
import { useRecorder } from "./use-recorder";
import { useSpeechPlayback } from "./use-speech-playback";

export type CorrectionState =
  | { status: "checking" }
  | { status: "done"; correction: Correction }
  | { status: "failed" };

export type TutorMessage =
  | { id: number; role: "learner"; text: string; correction: CorrectionState }
  | {
      id: number;
      role: "tutor";
      text: string;
      status: "streaming" | "done" | "failed";
    };

export type TutorStatus = "ready" | "listening" | "thinking" | "speaking";

type UseTutorSessionOptions = {
  languageCode: LanguageCode;
};

function toTurns(messages: TutorMessage[]): TutorTurn[] {
  return messages
    .filter((message) => message.role === "learner" || message.text)
    .map(({ role, text }) => ({ role, text }));
}

export function useTutorSession({ languageCode }: UseTutorSessionOptions) {
  const [mode, setMode] = useState<TutorMode>("chat");
  const nextIdRef = useRef(1);
  const [messages, setMessages] = useState<TutorMessage[]>(() => [
    {
      id: 0,
      role: "tutor",
      text: OPENING_LINES[languageCode].chat,
      status: "done",
    },
  ]);
  // Rekaman selesai lewat callback yang dibuat saat mulai merekam, jadi riwayat terbaru dibaca dari ref.
  const messagesRef = useRef(messages);
  const [isReplying, setIsReplying] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [hasTranscriptionFailed, setHasTranscriptionFailed] = useState(false);
  const [isVoiceOn, setIsVoiceOn] = useState(true);
  const playback = useSpeechPlayback();
  const recorder = useRecorder(transcribeAndSend);

  function updateMessages(change: (current: TutorMessage[]) => TutorMessage[]) {
    messagesRef.current = change(messagesRef.current);
    setMessages(messagesRef.current);
  }

  function updateMessage(id: number, patch: Partial<TutorMessage>) {
    updateMessages((current) =>
      current.map((message) =>
        message.id === id
          ? ({ ...message, ...patch } as TutorMessage)
          : message,
      ),
    );
  }

  function addTutorLine(text: string) {
    updateMessages((current) => [
      ...current,
      { id: nextIdRef.current++, role: "tutor", text, status: "done" },
    ]);
  }

  async function checkSentence(id: number, sentence: string) {
    try {
      const correction = await correctWithTutor({ sentence, languageCode });
      updateMessage(id, { correction: { status: "done", correction } });
    } catch {
      updateMessage(id, { correction: { status: "failed" } });
    }
  }

  async function streamReply(id: number, history: TutorTurn[]) {
    let reply = "";
    try {
      for await (const chunk of replyFromTutor({
        mode,
        languageCode,
        topic: TUTOR_TOPICS[mode],
        history: recentHistory(history),
      })) {
        reply += chunk;
        updateMessage(id, { text: reply });
      }
      updateMessage(id, { text: reply.trim(), status: "done" });
      if (isVoiceOn) {
        playback.play({ text: reply.trim(), languageCode, rate: "normal" });
      }
    } catch {
      updateMessage(id, { status: "failed" });
    }
  }

  async function send(text: string) {
    const sentence = text.trim();
    if (!sentence || isReplying) return;

    const learnerId = nextIdRef.current++;
    const tutorId = nextIdRef.current++;
    const history = [
      ...toTurns(messagesRef.current),
      { role: "learner" as const, text: sentence },
    ];
    updateMessages((current) => [
      ...current,
      {
        id: learnerId,
        role: "learner",
        text: sentence,
        correction: { status: "checking" },
      },
      { id: tutorId, role: "tutor", text: "", status: "streaming" },
    ]);

    setIsReplying(true);
    // Koreksi dan balasan berjalan paralel seperti di tech-spec 6.2.
    await Promise.all([
      checkSentence(learnerId, sentence),
      streamReply(tutorId, history),
    ]);
    setIsReplying(false);
  }

  async function transcribeAndSend(audio: Blob) {
    setIsTranscribing(true);
    setHasTranscriptionFailed(false);
    try {
      // Pelajar biasanya menjawab balasan Nusa terakhir, jadi kata-katanya membantu Whisper mengeja.
      const lastReply = messagesRef.current.findLast(
        ({ role }) => role === "tutor",
      );
      const text = await transcribeAudio({
        audio,
        languageCode,
        hint: fitTranscriptionHint(lastReply ? [lastReply.text] : []),
      });
      setIsTranscribing(false);
      await send(text);
    } catch {
      setIsTranscribing(false);
      setHasTranscriptionFailed(true);
    }
  }

  function changeMode(nextMode: TutorMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    addTutorLine(OPENING_LINES[languageCode][nextMode]);
  }

  const lastMessage = messages[messages.length - 1];
  const isWaitingForFirstWord =
    lastMessage.role === "tutor" &&
    lastMessage.status === "streaming" &&
    !lastMessage.text;

  const status: TutorStatus =
    recorder.status === "recording"
      ? "listening"
      : isTranscribing || isWaitingForFirstWord
        ? "thinking"
        : isReplying || playback.status === "playing"
          ? "speaking"
          : "ready";

  return {
    mode,
    changeMode,
    messages,
    turns: toTurns(messages),
    status,
    isBusy: isReplying || isTranscribing,
    send,
    recorder,
    hasTranscriptionFailed,
    hasVoiceFailed: playback.status === "failed",
    isVoiceOn,
    toggleVoice: () => setIsVoiceOn(!isVoiceOn),
  };
}
