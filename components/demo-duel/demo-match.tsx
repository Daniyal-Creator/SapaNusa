"use client";

import { useState } from "react";
import { RoundTimer } from "@/components/duel/round-timer";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { AnswerOption, type OptionState } from "@/components/ui/answer-option";
import { useDemoDuel } from "@/hooks/use-demo-duel";
import type { DemoDuelState } from "@/lib/game/demo-duel";
import {
  buildDemoQuestions,
  type DemoQuestion,
} from "@/lib/game/demo-questions";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";
import { DemoResult } from "./demo-result";
import { MysteryAvatar, ScoreCard } from "./demo-scoreboard";

const text = UI_TEXT.demoDuel;

type DemoMatchProps = {
  language: RegionalLanguage;
  nusaOutfit: NusaOutfit;
  onPlayAgain: () => void;
  onChangeLanguage: () => void;
};

function getOptionState(
  optionIndex: number,
  question: DemoQuestion,
  state: DemoDuelState,
): OptionState {
  const isPicked = optionIndex === state.choices.player;
  const isCorrect = optionIndex === question.correctOptionIndex;
  if (state.phase === "answering") return isPicked ? "selected" : "idle";
  if (isPicked) return isCorrect ? "correct" : "wrong";
  return isCorrect ? "revealed" : "idle";
}

function getRevealMessage(question: DemoQuestion, state: DemoDuelState) {
  if (state.choices.player === null) return text.reveal.timeout;
  return state.choices.player === question.correctOptionIndex
    ? text.reveal.correct
    : text.reveal.wrong;
}

function getNusaStatus(question: DemoQuestion, state: DemoDuelState) {
  if (state.phase === "reveal" && state.choices.nusa !== null) {
    return text.nusaPicked(state.choices.nusa === question.correctOptionIndex);
  }
  return state.choices.nusa === null
    ? text.nusaStatus.thinking
    : text.nusaStatus.answered;
}

export function DemoMatch({
  language,
  nusaOutfit,
  onPlayAgain,
  onChangeLanguage,
}: DemoMatchProps) {
  const [questions] = useState(() => buildDemoQuestions(language, Math.random));
  const { state, question, answer, expireRound } = useDemoDuel(questions);

  if (state.phase === "finished") {
    return (
      <DemoResult
        language={language}
        nusaOutfit={nusaOutfit}
        scores={state.scores}
        onPlayAgain={onPlayAgain}
        onChangeLanguage={onChangeLanguage}
      />
    );
  }

  const isAnswering = state.phase === "answering";
  const canAnswer = isAnswering && state.choices.player === null;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <ScoreCard
          name={text.playerName}
          score={state.scores.player}
          avatar={<MysteryAvatar />}
        />
        <RoundTimer
          key={state.roundIndex}
          isRunning={isAnswering}
          onExpire={expireRound}
        />
        <ScoreCard
          name={text.nusaName}
          score={state.scores.nusa}
          status={getNusaStatus(question, state)}
          isHighlighted
          avatar={
            <Nusa
              outfit={nusaOutfit}
              mood={state.choices.nusa === null ? "think" : "happy"}
              isInteractive={false}
              className="w-11 shrink-0"
            />
          }
        />
      </div>

      <p className="text-center text-sm font-bold text-muted">
        {text.roundCounter(state.roundIndex + 1, questions.length)}
      </p>

      <div className="card px-5 py-5 text-center">
        <h1>
          <span className="block font-sans text-sm font-bold text-muted">
            {text.promptLabel[question.kind]}
          </span>
          <span
            lang={language.code}
            className="mt-1 block text-2xl leading-snug md:text-3xl"
          >
            “{question.prompt}”
          </span>
        </h1>
      </div>

      <div
        role="group"
        aria-label={text.options}
        className={`grid gap-2.5 ${question.kind === "word" ? "sm:grid-cols-3" : ""}`}
      >
        {question.options.map((option, optionIndex) => (
          <AnswerOption
            key={option}
            text={option}
            state={getOptionState(optionIndex, question, state)}
            isInteractive={canAnswer}
            onSelect={() => canAnswer && answer(optionIndex)}
          />
        ))}
      </div>

      <p
        aria-live="polite"
        className="min-h-6 text-center font-bold text-heading"
      >
        {state.phase === "reveal" && getRevealMessage(question, state)}
      </p>
    </section>
  );
}
