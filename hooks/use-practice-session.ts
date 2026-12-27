import { useRef, useState } from "react";
import { askNusa, recentHistory } from "@/lib/adapters/tutor";
import { transcribeAudio } from "@/lib/adapters/transcription";
import type { LanguageCode } from "@/lib/languages";
import { fitTranscriptionHint } from "@/lib/speech/transcription-hint";
import { checkImitation } from "@/lib/tutor/imitation";
import {
  getSceneIndex,
  getStoryForTopic,
  type PracticeStory,
} from "@/lib/tutor/practice-story";
import {
  advancePracticeSession,
  getNusaExpression,
  startPracticeSession,
  type PracticeAction,
  type PracticeEvent,
  type PracticeMethod,
  type PracticeSession,
} from "@/lib/tutor/practice-session";
import {
  findUnspokenCardLine,
  mergeSameSpeedLines,
  pickTaskText,
  toAnswerCorrections,
  type NusaFlourish,
  type SpokenLine,
} from "@/lib/tutor/tutor-turn";
import { UI_TEXT } from "@/lib/ui-text";
import type { TutorTurn } from "@/lib/validators/tutor";
import { useHoldToTalk, type HoldRecording } from "./use-hold-to-talk";
import { useNusaVoiceQueue } from "./use-nusa-voice-queue";

const text = UI_TEXT.practice;
// Batas panjang satu giliran di riwayat yang dikirim ke AI (sama dengan validator).
const MAX_HISTORY_TEXT = 500;

export type PracticeMessage = {
  id: number;
  speaker: "nusa" | "learner";
  lines: SpokenLine[];
};

type AskNusaAction = Extract<PracticeAction, { type: "ask-nusa" }>;

type UsePracticeSessionOptions = {
  languageCode: LanguageCode;
  initialMethod: PracticeMethod;
};

function toHistory(messages: PracticeMessage[]): TutorTurn[] {
  return recentHistory(
    messages.map(({ speaker, lines }) => ({
      role: speaker === "learner" ? "learner" : "tutor",
      text: lines
        .map((line) => line.text)
        .join(" ")
        .slice(0, MAX_HISTORY_TEXT),
    })),
  );
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

// Menyambungkan mesin sesi (lib/tutor/practice-session) dengan AI, transkripsi, suara Nusa, dan tombol tekan-tahan.
export function usePracticeSession({
  languageCode,
  initialMethod,
}: UsePracticeSessionOptions) {
  const [session, setSession] = useState(() =>
    startPracticeSession(initialMethod),
  );
  const [messages, setMessages] = useState<PracticeMessage[]>([]);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [hasTranscriptionFailed, setHasTranscriptionFailed] = useState(false);
  const [failedTurn, setFailedTurn] = useState<AskNusaAction | null>(null);
  const [shouldHoldLonger, setShouldHoldLonger] = useState(false);
  const [flourish, setFlourish] = useState<NusaFlourish>("none");
  const [story, setStory] = useState<PracticeStory | null>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  // Panggilan async membaca keadaan terbaru dari ref, bukan dari render saat panggilan dimulai.
  const sessionRef = useRef<PracticeSession>(session);
  const messagesRef = useRef<PracticeMessage[]>(messages);
  const nextIdRef = useRef(0);
  const voice = useNusaVoiceQueue();

  const isListening =
    session.phase === "awaiting-answer" ||
    session.phase === "awaiting-imitation";
  const holdToTalk = useHoldToTalk({
    isEnabled: session.method === "voice" && isListening && !isTranscribing,
    onPressStart: () => {
      voice.stop();
      setShouldHoldLonger(false);
    },
    onRecorded: handleRecording,
  });

  function updateMessages(
    change: (current: PracticeMessage[]) => PracticeMessage[],
  ) {
    messagesRef.current = change(messagesRef.current);
    setMessages(messagesRef.current);
  }

  function addMessage(
    speaker: PracticeMessage["speaker"],
    lines: SpokenLine[],
  ): number {
    const id = nextIdRef.current++;
    updateMessages((current) => [...current, { id, speaker, lines }]);
    return id;
  }

  function appendLine(id: number, line: SpokenLine) {
    updateMessages((current) =>
      current.map((message) =>
        message.id === id
          ? { ...message, lines: [...message.lines, line] }
          : message,
      ),
    );
  }

  function say(lines: SpokenLine[]) {
    addMessage("nusa", lines);
    for (const line of mergeSameSpeedLines(lines)) speak(line);
  }

  function speak(line: SpokenLine) {
    voice.enqueue({
      text: line.text,
      languageCode,
      rate: line.isSlow ? "slow" : "normal",
    });
  }

  function dispatch(event: PracticeEvent) {
    const step = advancePracticeSession(sessionRef.current, event);
    sessionRef.current = step.session;
    setSession(step.session);
    for (const action of step.actions) void perform(action);
  }

  async function perform(action: PracticeAction) {
    switch (action.type) {
      case "ask-nusa":
        return requestNusaTurn(action);
      case "ask-to-repeat":
        return say([
          {
            text: pickRandom(text.askRepeat),
            language: "indonesian",
            isSlow: false,
          },
        ]);
      case "replay-focus-words":
        return say([
          { text: text.focusWordsIntro, language: "indonesian", isSlow: false },
          { text: action.words.join(", "), language: "regional", isSlow: true },
        ]);
      case "replay-correct-sentence":
        return replayCorrectSentence();
      case "save-session":
        // Hasil sesi disimpan oleh layar ringkasan saat tampil.
        return;
    }
  }

  function replayCorrectSentence() {
    const correctSentence = sessionRef.current.imitation?.correctSentence;
    if (!correctSentence) return;
    say([
      { text: text.replayIntro, language: "indonesian", isSlow: false },
      { text: correctSentence, language: "regional", isSlow: true },
    ]);
  }

  async function requestNusaTurn(action: AskNusaAction) {
    setFailedTurn(null);
    const { topic, task, taskNumber } = sessionRef.current;
    // Tugas berikutnya dimainkan di adegan baru, jadi kamera sudah bergeser selagi Nusa berpikir.
    const turnScene = getSceneIndex(
      action.turn === "next-task" ? taskNumber + 1 : taskNumber,
    );
    setSceneIndex(turnScene);
    const history = toHistory(messagesRef.current);
    const learnerText =
      action.turn === "answer" ? action.learnerText : undefined;
    const messageId = addMessage("nusa", []);
    // Kalimat pertama langsung diputar agar Nusa cepat terdengar; sisanya ditahan lalu dibacakan bersambung.
    // Salam penutup baru diucapkan setelah halaman hasil tampil (speakClosingLines).
    const speakLine = action.turn === "closing" ? () => undefined : speak;
    const heldLines: SpokenLine[] = [];
    let hasSpokenFirstLine = false;
    const speakHeldLines = () => {
      for (const line of mergeSameSpeedLines(heldLines.splice(0))) {
        speakLine(line);
      }
    };
    const hearLine = (line: SpokenLine) => {
      appendLine(messageId, line);
      if (!hasSpokenFirstLine) {
        hasSpokenFirstLine = true;
        speakLine(line);
        return;
      }
      const lastHeld = heldLines.at(-1);
      if (lastHeld && lastHeld.isSlow !== line.isSlow) speakHeldLines();
      heldLines.push(line);
    };
    try {
      const output = await askNusa(
        {
          languageCode,
          topic: topic ?? "",
          task,
          turn: action.turn,
          previousOutcome:
            "previousOutcome" in action ? action.previousOutcome : undefined,
          learnerText,
          storyId: topic ? getStoryForTopic(topic).id : undefined,
          sceneIndex: turnScene,
          // Jawaban yang sedang dinilai sudah ada di riwayat sebagai pesan terakhir; AI menerimanya lewat learnerText.
          history: learnerText === undefined ? history : history.slice(0, -1),
        },
        hearLine,
      );
      const cardLine = findUnspokenCardLine(action.turn, output);
      if (cardLine) hearLine(cardLine);
      speakHeldLines();
      setFlourish(output.flourish);
      if (action.turn === "answer") {
        dispatch({
          type: "answer-judged",
          verdict: output.verdict ?? "off-topic",
          corrections: toAnswerCorrections(output, action.learnerText),
          correctSentence: output.correctSentence ?? undefined,
          focusWords: output.focusWords,
        });
      } else if (action.turn === "closing") {
        dispatch({ type: "closed" });
      } else {
        dispatch({ type: "task-given", task: pickTaskText(output) });
      }
    } catch {
      updateMessages((current) =>
        current.filter((message) => message.id !== messageId),
      );
      setFailedTurn(action);
    }
  }

  function retryNusaTurn() {
    if (failedTurn) void requestNusaTurn(failedTurn);
  }

  // Jawaban atau tiruan pelajar (dari suara atau ketikan) diteruskan ke langkah yang sedang ditunggu.
  function submitLearnerText(learnerText: string) {
    const current = sessionRef.current;
    addMessage("learner", [
      { text: learnerText, language: "regional", isSlow: false },
    ]);
    if (current.phase === "awaiting-imitation" && current.imitation) {
      const result = checkImitation({
        correctSentence: current.imitation.correctSentence,
        focusWords: current.imitation.focusWords,
        transcript: learnerText,
      });
      dispatch({ type: "imitation-checked", result });
      return;
    }
    dispatch({ type: "answer-heard", text: learnerText });
  }

  // Petunjuk Whisper: Contoh Benar saat menirukan, Tugas Bicara saat menjawab (ADR 0004).
  function transcriptionHint(): string {
    const { imitation, task } = sessionRef.current;
    return fitTranscriptionHint([imitation?.correctSentence ?? task ?? ""]);
  }

  async function handleRecording(recording: HoldRecording) {
    if (recording.decision !== "send") {
      if (recording.decision === "too-short") setShouldHoldLonger(true);
      else dispatch({ type: "unclear" });
      return;
    }
    setIsTranscribing(true);
    setHasTranscriptionFailed(false);
    try {
      const { transcript, isUnclear } = await transcribeAudio({
        audio: recording.audio,
        languageCode,
        hint: transcriptionHint(),
      });
      if (isUnclear) dispatch({ type: "unclear" });
      else submitLearnerText(transcript);
    } catch {
      setHasTranscriptionFailed(true);
    } finally {
      setIsTranscribing(false);
    }
  }

  function submitTyped(typed: string) {
    const learnerText = typed.trim();
    if (learnerText && isListening) submitLearnerText(learnerText);
  }

  function chooseTopic(topic: string) {
    setStory(getStoryForTopic(topic));
    setSceneIndex(0);
    dispatch({ type: "topic-chosen", topic });
  }

  function changeMethod(method: PracticeMethod) {
    dispatch({ type: "method-changed", method });
  }

  // Mulai lagi dari pilih topik dengan cara latihan yang sama; dipakai saat halaman dibuka lagi setelah sesi beres.
  function restartSession() {
    voice.stop();
    const fresh = startPracticeSession(sessionRef.current.method);
    sessionRef.current = fresh;
    setSession(fresh);
    updateMessages(() => []);
    setIsTranscribing(false);
    setHasTranscriptionFailed(false);
    setFailedTurn(null);
    setShouldHoldLonger(false);
    setFlourish("none");
    setStory(null);
    setSceneIndex(0);
  }

  function stopSession() {
    voice.stop();
    dispatch({ type: "stopped" });
  }

  // Giliran penutup selalu menjadi pesan terakhir sebelum sesi selesai.
  const lastMessage = messages.at(-1);
  const closingLines =
    session.phase === "finished" && lastMessage?.speaker === "nusa"
      ? lastMessage.lines
      : [];

  function speakClosingLines() {
    for (const line of mergeSameSpeedLines(closingLines)) speak(line);
  }

  return {
    session,
    messages,
    story,
    sceneIndex,
    closingLines,
    speakClosingLines,
    expression: isTranscribing
      ? "thinking"
      : getNusaExpression(session, { isRecording: holdToTalk.isRecording }),
    flourish,
    isListening,
    isTranscribing,
    hasTranscriptionFailed,
    hasNusaFailed: failedTurn !== null,
    shouldHoldLonger,
    voice,
    holdToTalk,
    chooseTopic,
    changeMethod,
    submitTyped,
    replayCorrectSentence,
    retryNusaTurn,
    restartSession,
    stopSession,
  };
}
