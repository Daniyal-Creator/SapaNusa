"use client";

import { useState } from "react";
import { RoundTimer } from "@/components/duel/round-timer";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import type { OptionState } from "@/components/ui/answer-option";
import { useAnswerSound } from "@/hooks/use-answer-sound";
import { useDemoDuel } from "@/hooks/use-demo-duel";
import { useHitSound } from "@/hooks/use-hit-sound";
import { getAnswerOutcome } from "@/lib/sound/answer-sound";
import {
  buildDemoRecap,
  getDemoOutcome,
  type DemoDuelState,
} from "@/lib/game/demo-duel";
import {
  getArenaBackdrop,
  getArenaClash,
  getNusaPose,
} from "@/lib/game/demo-arena";
import {
  buildDemoQuestions,
  type DemoQuestion,
} from "@/lib/game/demo-questions";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";
import { ArenaBackdrop } from "./arena-backdrop";
import { ArenaHitMarker } from "./arena-hit-marker";
import {
  ArenaAnswerOption,
  ArenaProjectile,
  RegionBadge,
  RoundProgress,
} from "./arena-parts";
import { MiniNusa, NusaStage, PlayerStage } from "./arena-stage";
import { DemoFinale } from "./demo-finale";
import { DemoResult } from "./demo-result";
import { MysteryAvatar, ScoreCard } from "./demo-scoreboard";

const text = UI_TEXT.demoDuel;
// Sama dengan jeda animasi ledakan "POW!" (burst-pop) di demo-arena.module.css.
const DEMO_IMPACT_MS = 500;

type DemoMatchProps = {
  language: RegionalLanguage;
  nusaOutfit: NusaOutfit;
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

// Benar atau salahnya pemain baru diumumkan saat ronde dibuka, bersamaan dengan warna pilihan jawaban.
function getRevealedPlayerResult(question: DemoQuestion, state: DemoDuelState) {
  if (state.phase === "answering" || state.choices.player === null) return null;
  return state.choices.player === question.correctOptionIndex;
}

function getRevealMessage(question: DemoQuestion, state: DemoDuelState) {
  if (state.choices.player === null) return text.reveal.timeout;
  return state.choices.player === question.correctOptionIndex
    ? text.reveal.correct
    : text.reveal.wrong;
}

function getNusaStatus(question: DemoQuestion, state: DemoDuelState) {
  const nusaChoice = state.choices.nusa;
  if (state.phase === "answering") {
    return nusaChoice === null
      ? text.nusaStatus.thinking
      : text.nusaStatus.answered;
  }
  if (nusaChoice === null) return text.nusaStatus.timeout;
  return text.nusaPicked(nusaChoice === question.correctOptionIndex);
}

export function DemoMatch({ language, nusaOutfit }: DemoMatchProps) {
  const [questions] = useState(() => buildDemoQuestions(language, Math.random));
  const { state, question, answer, expireRound } = useDemoDuel(questions);
  const [isFinaleOpen, setIsFinaleOpen] = useState(true);
  const isFinished = state.phase === "finished";
  useAnswerSound(getAnswerOutcome(getRevealedPlayerResult(question, state)));
  const clash = getArenaClash(state, question.correctOptionIndex);
  useHitSound(
    clash.attacker === "player" ? String(state.roundIndex) : null,
    DEMO_IMPACT_MS,
  );

  if (isFinished && !isFinaleOpen) {
    return (
      <div className="mx-auto w-full max-w-lesson px-4 pt-6 pb-10">
        <DemoResult
          language={language}
          nusaOutfit={nusaOutfit}
          scores={state.scores}
          recap={buildDemoRecap(questions, state.history)}
        />
      </div>
    );
  }

  const isAnswering = state.phase === "answering";
  const canAnswer = isAnswering && state.choices.player === null;
  const nusaPose = getNusaPose(
    state,
    question.correctOptionIndex,
    getDemoOutcome(state.scores),
  );
  const nusaStatus = getNusaStatus(question, state);
  const roundKey = state.roundIndex;

  return (
    <section className="relative isolate flex-1 overflow-hidden">
      <ArenaBackdrop backdrop={getArenaBackdrop(language.code)} />
      <div className="relative mx-auto grid w-full max-w-screen-2xl gap-x-4 px-4 pt-4 pb-10 lg:grid-cols-[1fr_minmax(0,40rem)_1fr] lg:items-end">
        <PlayerStage
          roundKey={roundKey}
          clash={clash}
          className="hidden justify-self-center lg:block"
        />

        <div className="flex min-w-0 flex-col gap-3">
          <RegionBadge languageName={language.name} />

          <div className="flex items-center gap-2">
            <div className="relative flex min-w-0 flex-1">
              <ScoreCard
                name={text.playerName}
                score={state.scores.player}
                avatar={<MysteryAvatar />}
              />
              {clash.isPlayerHit && (
                <span className="absolute inset-y-0 left-0 w-16 lg:hidden">
                  <ArenaHitMarker word={text.arena.hitBurst.player} isCompact />
                </span>
              )}
            </div>
            <RoundTimer
              key={roundKey}
              isRunning={isAnswering}
              onExpire={expireRound}
            />
            <ScoreCard
              name={text.nusaName}
              score={state.scores.nusa}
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

          <RoundProgress
            current={state.roundIndex + 1}
            total={questions.length}
          />

          <MiniNusa
            roundKey={roundKey}
            clash={clash}
            pose={nusaPose}
            status={nusaStatus}
            className="lg:hidden"
          />

          <div className="card px-4 py-4 text-center shadow-popup md:px-5 md:py-5">
            <h1>
              <span className="block font-sans text-sm font-bold text-muted">
                {text.promptLabel[question.kind]}
              </span>
              <span
                lang={language.code}
                className="mt-1 block text-xl leading-snug md:text-3xl"
              >
                “{question.prompt}”
              </span>
            </h1>
          </div>

          <div role="group" aria-label={text.options} className="grid gap-2.5">
            {question.options.map((option, optionIndex) => (
              <ArenaAnswerOption
                key={option}
                letter={text.arena.optionLetters[optionIndex]}
                text={option}
                state={getOptionState(optionIndex, question, state)}
                isInteractive={canAnswer}
                onSelect={() => canAnswer && answer(optionIndex)}
              />
            ))}
          </div>

          <p
            aria-live="polite"
            className="mx-auto min-h-6 rounded-full bg-card/85 px-3 text-center font-bold text-heading empty:bg-transparent"
          >
            {!isAnswering && getRevealMessage(question, state)}
          </p>
        </div>

        <NusaStage
          roundKey={roundKey}
          clash={clash}
          pose={nusaPose}
          status={nusaStatus}
          className="hidden justify-self-center lg:block"
        />

        <ArenaProjectile key={`projectile-${roundKey}`} clash={clash} />
      </div>

      {isFinished && (
        <DemoFinale
          language={language}
          outcome={getDemoOutcome(state.scores)}
          scores={state.scores}
          nusaOutfit={nusaOutfit}
          onClose={() => setIsFinaleOpen(false)}
        />
      )}
    </section>
  );
}
