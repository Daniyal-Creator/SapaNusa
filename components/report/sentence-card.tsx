"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ListenButton } from "@/components/lesson/listen-button";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import { splitMistakeParts } from "@/lib/game/roleplay-report";
import type { LanguageCode } from "@/lib/languages";
import {
  hasCorrectedVersion,
  type Correction,
  type MistakeType,
} from "@/lib/tutor/correction";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;

const TYPE_CLASSES: Record<MistakeType, string> = {
  vocabulary: "bg-highlight text-heading",
  grammar: "bg-success text-page",
  politeness: "bg-primary text-page",
};

type SentenceCardProps = {
  number: number;
  sentence: Correction;
  languageCode: LanguageCode;
};

export function SentenceCard({
  number,
  sentence,
  languageCode,
}: SentenceCardProps) {
  const playback = useSpeechPlayback();
  const { mistakes } = sentence;
  const hasMistakes = mistakes.length > 0;
  const parts = splitMistakeParts(
    sentence.learnerSentence,
    mistakes.map(({ word }) => word),
  );

  return (
    <article className="card flex flex-col gap-2.5 p-3.5 motion-safe:animate-rise">
      <div className="flex items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-extrabold text-page">
          {number}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold whitespace-nowrap ${hasMistakes ? "bg-danger-tint text-danger" : "bg-success-tint text-success"}`}
        >
          {hasMistakes
            ? text.sentenceStatus.mistakes(mistakes.length)
            : text.sentenceStatus.correct}
        </span>
        <span className="flex-1" />
        <ListenButton
          label={text.listen}
          status={playback.statusOf("normal")}
          onListen={() =>
            playback.play({
              text: sentence.correctedSentence,
              languageCode,
              rate: "normal",
            })
          }
        />
      </div>

      <p lang={languageCode} className="leading-relaxed">
        {parts.map((part, index) =>
          part.isMistake ? (
            <s
              key={index}
              className="rounded bg-danger-tint px-0.5 font-extrabold text-danger decoration-2"
            >
              {part.text}
            </s>
          ) : (
            <span key={index}>{part.text}</span>
          ),
        )}
      </p>

      {hasMistakes ? (
        <>
          {hasCorrectedVersion(sentence) && (
            <p className="rounded-xl bg-success-tint px-2.5 py-2 text-sm">
              <span className="font-bold text-success">{text.corrected}</span>{" "}
              <span lang={languageCode}>{sentence.correctedSentence}</span>
            </p>
          )}
          <ul className="flex flex-col gap-2 text-sm">
            {mistakes.map((mistake) => (
              <li key={mistake.word} className="flex flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${TYPE_CLASSES[mistake.type]}`}
                  >
                    {text.mistakeTypes[mistake.type]}
                  </span>
                  <s lang={languageCode} className="font-bold text-danger">
                    {mistake.word}
                  </s>
                  <ArrowRight
                    className="size-3.5 text-muted"
                    aria-label={text.becomes}
                  />
                  <b lang={languageCode} className="text-success">
                    {mistake.correction}
                  </b>
                </span>
                <span className="text-muted">{mistake.explanation}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="flex items-start gap-2 rounded-xl bg-success-tint px-2.5 py-2 text-sm text-success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          {text.praise}
        </p>
      )}
    </article>
  );
}
