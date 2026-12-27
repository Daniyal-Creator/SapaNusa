"use client";

import { Check, ChevronDown, Volume2 } from "lucide-react";
import { useId, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.roleplay.card;
// Di layar lebar kartu terbuka di samping panggung; di HP kartu jadi laci yang tertutup dulu.
const WIDE_SCREEN_QUERY = "(min-width: 64rem)";

type RoleplayCardPanelProps = {
  card: RoleplayCard;
  completedGoals: boolean[];
};

export function RoleplayCardPanel({
  card,
  completedGoals,
}: RoleplayCardPanelProps) {
  const isWideScreen = useMediaQuery(WIDE_SCREEN_QUERY);
  const [openChoice, setOpenChoice] = useState<boolean | null>(null);
  const isOpen = openChoice ?? isWideScreen;
  const contentId = useId();
  const playback = useSpeechPlayback();
  const doneCount = completedGoals.filter(Boolean).length;

  return (
    <section
      data-guide-target="session-card"
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[62dvh] min-h-0 flex-col overflow-hidden rounded-3xl border-2 border-card bg-card shadow-[0_4px_0_var(--color-heading)] lg:static lg:max-h-none"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        aria-label={text.toggle}
        onClick={() => setOpenChoice(!isOpen)}
        className="flex w-full shrink-0 cursor-pointer items-center gap-2.5 bg-highlight px-3.5 py-2.5 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[0.65rem] font-extrabold tracking-wider text-muted uppercase">
            {text.label}
          </span>
          <b className="block font-heading text-lg leading-tight">
            {card.title}
          </b>
        </span>
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-extrabold text-page">
          {text.goalsProgress(doneCount, card.goals.length)}
        </span>
        <ChevronDown
          className={`size-5 text-primary transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id={contentId}
        hidden={!isOpen}
        className="flex min-h-0 flex-col gap-2.5 overflow-y-auto px-3.5 py-3 text-sm"
      >
        <p className="text-muted">{card.situation}</p>
        <p className="font-semibold">
          {UI_TEXT.matchmaking.cards.roles(card.roleA, card.roleB)}
        </p>
        <h3 className="sr-only">{text.goalsHeading}</h3>
        <ol className="flex flex-col gap-1.5">
          {card.goals.map((goal, index) => {
            const isDone = completedGoals[index];
            return (
              <li
                key={goal.keyPhrase}
                className={`flex items-center gap-2 font-bold ${isDone ? "text-success" : ""}`}
              >
                <span
                  className={`grid size-5.5 shrink-0 place-items-center rounded-full border-2 text-[0.65rem] ${isDone ? "border-success bg-success text-page" : "border-border-deco text-muted"}`}
                >
                  {isDone ? <Check className="size-3.5" /> : index + 1}
                </span>
                {goal.description}
                {isDone && <span className="sr-only">, {text.goalDone}</span>}
              </li>
            );
          })}
        </ol>
        <h3 className="text-xs font-extrabold text-muted">
          {text.keyPhrasesHeading}
        </h3>
        <ul className="flex flex-wrap gap-1.5">
          {card.goals.map(({ keyPhrase }) => (
            <li key={keyPhrase}>
              <button
                type="button"
                aria-label={text.listenPhrase(keyPhrase)}
                onClick={() =>
                  playback.play({
                    text: keyPhrase,
                    languageCode: card.languageCode,
                    rate: "slow",
                  })
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-[1.5px] border-border-deco bg-surface px-2.5 font-bold hover:bg-highlight"
              >
                <Volume2 className="size-4 text-muted" />
                <span lang={card.languageCode}>{keyPhrase}</span>
              </button>
            </li>
          ))}
        </ul>
        {playback.status === "failed" && (
          <p role="alert" className="text-xs font-bold text-danger">
            {UI_TEXT.lesson.listenFailed}
          </p>
        )}
        <h3 className="text-xs font-extrabold text-muted">
          {text.examplesHeading}
        </h3>
        <ul className="flex flex-col gap-0.5 italic">
          {card.exampleLines.map((line) => (
            <li key={line} lang={card.languageCode}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
