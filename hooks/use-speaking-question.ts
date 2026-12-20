import { useState } from "react";
import { transcribeAudio } from "@/lib/adapters/transcription";
import type { LanguageCode } from "@/lib/languages";
import {
  judgeSpeakingAttempt,
  SPEAKING_CHANCES,
  type SpeakingVerdict,
} from "@/lib/lesson/speaking-chances";
import { compareTranscript, type SpeechComparison } from "@/lib/speech/compare";
import { fitTranscriptionHint } from "@/lib/speech/transcription-hint";
import { useRecorder, type RecorderProblem } from "./use-recorder";

export type SpeakingPhase = "idle" | "recording" | "checking" | "judged";
export type SpeakingProblem = RecorderProblem | "check-failed";

export type Judgement = {
  transcript: string;
  comparison: SpeechComparison;
  verdict: SpeakingVerdict;
};

type UseSpeakingQuestionOptions = {
  target: string;
  languageCode: LanguageCode;
};

export function useSpeakingQuestion({
  target,
  languageCode,
}: UseSpeakingQuestionOptions) {
  const [chancesLeft, setChancesLeft] = useState(SPEAKING_CHANCES);
  const [isChecking, setIsChecking] = useState(false);
  const [judgement, setJudgement] = useState<Judgement | null>(null);
  // Rekaman yang gagal diperiksa disimpan agar bisa dikirim ulang tanpa merekam lagi.
  const [failedAudio, setFailedAudio] = useState<Blob | null>(null);

  async function checkAudio(audio: Blob) {
    setFailedAudio(null);
    setIsChecking(true);

    try {
      const { transcript } = await transcribeAudio({
        audio,
        languageCode,
        hint: fitTranscriptionHint([target]),
      });
      const comparison = compareTranscript(target, transcript);
      const verdict = judgeSpeakingAttempt(chancesLeft, comparison.passed);

      setChancesLeft(verdict.chancesLeft);
      setJudgement({ transcript, comparison, verdict });
    } catch {
      setFailedAudio(audio);
    } finally {
      setIsChecking(false);
    }
  }

  const recorder = useRecorder(checkAudio);

  function toggleRecording() {
    if (recorder.status === "recording") {
      recorder.stop();
    } else if (!isChecking && judgement === null) {
      setFailedAudio(null);
      recorder.start();
    }
  }

  function getPhase(): SpeakingPhase {
    if (judgement !== null) return "judged";
    if (isChecking) return "checking";
    return recorder.status === "recording" ? "recording" : "idle";
  }

  const problem: SpeakingProblem | null =
    recorder.problem ?? (failedAudio ? "check-failed" : null);

  return {
    phase: getPhase(),
    judgement,
    problem,
    toggleRecording,
    retryCheck: () => failedAudio && checkAudio(failedAudio),
    tryAgain: () => setJudgement(null),
  };
}
