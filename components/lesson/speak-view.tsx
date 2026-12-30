"use client";

import { useRef } from "react";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button } from "@/components/ui/button";
import {
  useSpeakingQuestion,
  type Judgement,
  type SpeakingPhase,
  type SpeakingProblem,
} from "@/hooks/use-speaking-question";
import { useAnswerSound } from "@/hooks/use-answer-sound";
import { useDelayedValue } from "@/hooks/use-delayed-value";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import { getAnswerOutcome } from "@/lib/sound/answer-sound";
import type { LanguageCode } from "@/lib/languages";
import { CORRECT_ANSWER_XP, WRONG_ANSWER_XP } from "@/lib/lesson/question-xp";
import { UI_TEXT } from "@/lib/ui-text";
import type { SpeakQuestion } from "@/lib/validators/question";
import { ListenButton } from "./listen-button";
import { MicControl } from "./mic-control";
import { QuestionBubble } from "./question-bubble";
import { ResultPanel } from "./result-panel";
import { SentenceWords } from "./sentence-words";

const text = UI_TEXT.lesson.speaking;
// Nusa sedih sebentar saat ucapan belum pas, lalu melambai untuk menyemangati.
const SAD_MOOD_DURATION_MS = 1600;

const PROBLEM_MESSAGES: Record<SpeakingProblem, string> = {
  "permission-denied": text.permissionDenied,
  unavailable: text.unavailable,
  "check-failed": text.checkFailed,
};

function stripPunctuation(word: string) {
  return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

type MoodInput = {
  phase: SpeakingPhase;
  judgement: Judgement | null;
  isTalking: boolean;
  isFreshJudgement: boolean;
};

function getMood({
  phase,
  judgement,
  isTalking,
  isFreshJudgement,
}: MoodInput): NusaMood {
  if (isTalking) return "talk";
  if (phase === "recording") return "think";
  if (judgement === null) return "idle";
  if (judgement.verdict.outcome === "passed") return "happy";
  return isFreshJudgement ? "sad" : "wave";
}

type JudgementPanelProps = {
  judgement: Judgement;
  onTryAgain: () => void;
  onFinish: (isCorrect: boolean) => void;
};

function JudgementPanel({
  judgement: { comparison, verdict },
  onTryAgain,
  onFinish,
}: JudgementPanelProps) {
  const score = text.score(comparison.score);

  switch (verdict.outcome) {
    case "passed":
      return (
        <ResultPanel
          tone="correct"
          title={text.passed.title}
          description={text.passed.description}
          xpEarned={CORRECT_ANSWER_XP}
          score={score}
          actionLabel={text.passed.action}
          onAction={() => onFinish(true)}
        />
      );
    case "retry": {
      const wrongWords = comparison.words
        .filter(({ isCorrect }) => !isCorrect)
        .map(({ word }) => stripPunctuation(word));

      return (
        <ResultPanel
          tone="wrong"
          title={text.retry.title}
          description={text.retry.description(wrongWords, verdict.chancesLeft)}
          score={score}
          actionLabel={text.retry.action}
          onAction={onTryAgain}
        />
      );
    }
    case "exhausted":
      return (
        <ResultPanel
          tone="wrong"
          title={text.exhausted.title}
          description={text.exhausted.description}
          xpEarned={WRONG_ANSWER_XP}
          score={score}
          actionLabel={text.exhausted.action}
          onAction={() => onFinish(false)}
        />
      );
  }
}

type ProblemNoticeProps = {
  problem: SpeakingProblem;
  onRetry: () => void;
  onSkip: () => void;
};

function ProblemNotice({ problem, onRetry, onSkip }: ProblemNoticeProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-2xl border-2 border-danger bg-danger-tint p-4"
    >
      <p className="text-sm font-bold">{PROBLEM_MESSAGES[problem]}</p>
      <div className="flex flex-wrap gap-3">
        {problem !== "unavailable" && (
          <Button variant="secondary" onClick={onRetry}>
            {text.retryAction}
          </Button>
        )}
        <Button variant="secondary" onClick={onSkip}>
          {text.skip}
        </Button>
      </div>
    </div>
  );
}

type SpeakViewProps = {
  question: SpeakQuestion;
  languageCode: LanguageCode;
  onFinish: (isCorrect: boolean) => void;
};

export function SpeakView({
  question,
  languageCode,
  onFinish,
}: SpeakViewProps) {
  const speaking = useSpeakingQuestion({
    target: question.prompt,
    languageCode,
  });
  const speech = useSpeechPlayback();
  const micRef = useRef<HTMLButtonElement>(null);
  const { phase, judgement, problem } = speaking;
  const settledJudgement = useDelayedValue(judgement, SAD_MOOD_DURATION_MS);
  useAnswerSound(
    judgement && getAnswerOutcome(judgement.verdict.outcome === "passed"),
  );

  function listen(rate: "normal" | "slow") {
    speech.play({ text: question.prompt, languageCode, rate });
  }

  function tryAgain() {
    speaking.tryAgain();
    micRef.current?.focus();
  }

  return (
    <>
      <QuestionBubble
        languageCode={languageCode}
        mood={getMood({
          phase,
          judgement,
          isTalking: speech.status === "playing",
          isFreshJudgement: judgement !== settledJudgement,
        })}
      >
        <SentenceWords
          sentence={question.prompt}
          languageCode={languageCode}
          words={judgement?.comparison.words ?? null}
        />
        <p className="text-sm text-muted">{question.payload.translation}</p>
        <div className="flex flex-wrap gap-2">
          <ListenButton
            status={speech.statusOf("normal")}
            onListen={() => listen("normal")}
          />
          <ListenButton
            label={text.listenSlow}
            status={speech.statusOf("slow")}
            onListen={() => listen("slow")}
          />
        </div>
      </QuestionBubble>

      {judgement !== null && judgement.verdict.outcome !== "passed" && (
        <p className="rounded-xl bg-highlight px-3 py-2.5 text-sm">
          <b>{text.heard}</b>{" "}
          {judgement.transcript ? (
            <span lang={languageCode}>“{judgement.transcript}”</span>
          ) : (
            text.heardNothing
          )}
        </p>
      )}

      <MicControl
        ref={micRef}
        phase={phase}
        onToggle={speaking.toggleRecording}
      />

      {problem !== null && (
        <ProblemNotice
          problem={problem}
          onRetry={
            problem === "check-failed"
              ? speaking.retryCheck
              : speaking.toggleRecording
          }
          onSkip={() => onFinish(false)}
        />
      )}

      {judgement !== null && (
        <JudgementPanel
          judgement={judgement}
          onTryAgain={tryAgain}
          onFinish={onFinish}
        />
      )}
    </>
  );
}
