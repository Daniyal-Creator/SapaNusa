"use client";

import { BookOpen, ListChecks, MessageCircle, Quote } from "lucide-react";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { SpeechRate } from "@/lib/adapters/speech";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { LessonExplanation as LessonExplanationContent } from "@/lib/validators/lesson-explanation";
import {
  ExplanationHeading,
  ExplanationLayout,
  staggerStyle,
  TONE_CLASSES,
  type ExplanationOverviewItem,
  type ExplanationTone,
} from "./explanation-layout";
import { ListenButton } from "./listen-button";

const text = UI_TEXT.lesson.explanation;
const VOCABULARY_HEADING_ID = "lesson-vocabulary-heading";
const EXAMPLE_HEADING_ID = "lesson-example-heading";
const WORD_TONES: ExplanationTone[] = ["teal", "plum", "terracotta", "gold"];

type SpokenTextButtonProps = {
  spokenText: string;
  languageCode: LanguageCode;
  rate?: SpeechRate;
  label?: string;
  accessibleName: string;
  iconOnly?: boolean;
};

// Tiap tombol punya pemutarnya sendiri, jadi status "memutar" hanya tampil di tombol yang ditekan.
function SpokenTextButton({
  spokenText,
  languageCode,
  rate = "normal",
  label,
  accessibleName,
  iconOnly,
}: SpokenTextButtonProps) {
  const speech = useSpeechPlayback();

  return (
    <ListenButton
      status={speech.status}
      label={label}
      accessibleName={accessibleName}
      iconOnly={iconOnly}
      onListen={() => speech.play({ text: spokenText, languageCode, rate })}
    />
  );
}

type LessonExplanationProps = {
  title: string;
  content: LessonExplanationContent;
  languageCode: LanguageCode;
  questionCount?: number;
  actionLabel: string;
  onAction: () => void;
  backHref: string;
};

export function LessonExplanation({
  title,
  content: { explanation, words, example, note },
  languageCode,
  questionCount,
  actionLabel,
  onAction,
  backHref,
}: LessonExplanationProps) {
  const overview: ExplanationOverviewItem[] = [
    { icon: BookOpen, label: text.wordCount(words.length), tone: "teal" },
    { icon: MessageCircle, label: text.exampleCount, tone: "plum" },
  ];
  if (questionCount) {
    overview.push({
      icon: ListChecks,
      label: text.questionCount(questionCount),
      tone: "terracotta",
    });
  }

  return (
    <ExplanationLayout
      title={title}
      languageCode={languageCode}
      explanation={explanation}
      note={note}
      overview={overview}
      tips={text.tips}
      actionLabel={actionLabel}
      onAction={onAction}
      backHref={backHref}
    >
      <section
        aria-labelledby={VOCABULARY_HEADING_ID}
        className="flex flex-col gap-3"
      >
        <ExplanationHeading
          id={VOCABULARY_HEADING_ID}
          icon={BookOpen}
          tone="teal"
        >
          {text.vocabulary}
        </ExplanationHeading>
        <p className="text-muted">{text.vocabularyIntro}</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {words.map(({ word, meaning }, index) => {
            const tone = TONE_CLASSES[WORD_TONES[index % WORD_TONES.length]];
            return (
              <li
                key={word}
                style={staggerStyle(index)}
                className={`card relative flex items-center gap-3 overflow-hidden rounded-2xl border-l-[6px] py-3 pr-2 pl-4 transition-transform motion-safe:animate-speech-pop motion-safe:hover:-translate-y-0.5 ${tone.stripe}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full font-heading text-lg font-extrabold ${tone.tint}`}
                >
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p
                    lang={languageCode}
                    className="font-heading text-xl leading-tight font-extrabold text-heading"
                  >
                    {word}
                  </p>
                  <p className="text-sm text-muted">
                    <span className="sr-only">{text.meaning}: </span>
                    {meaning}
                  </p>
                </div>
                <SpokenTextButton
                  spokenText={word}
                  languageCode={languageCode}
                  accessibleName={text.listenTo(word)}
                  iconOnly
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section
        aria-labelledby={EXAMPLE_HEADING_ID}
        className="flex flex-col gap-3"
      >
        <ExplanationHeading
          id={EXAMPLE_HEADING_ID}
          icon={MessageCircle}
          tone="plum"
        >
          {text.example}
        </ExplanationHeading>
        <p className="text-muted">{text.exampleIntro}</p>
        <div className="relative flex flex-col gap-3 overflow-hidden rounded-3xl border-2 border-plum/40 bg-card p-5 shadow-card">
          <div
            aria-hidden="true"
            className="ornament-kawung absolute inset-y-0 right-0 w-32 opacity-30 [mask-image:linear-gradient(to_left,black,transparent)]"
          />
          <Quote
            aria-hidden="true"
            className="absolute right-3 -bottom-2 size-16 rotate-180 fill-plum/15 text-plum/30"
          />
          <p
            lang={languageCode}
            className="relative font-heading text-2xl leading-snug font-extrabold text-heading sm:text-3xl"
          >
            {example.sentence}
          </p>
          <p className="relative inline-flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-plum px-2.5 py-0.5 text-xs font-extrabold tracking-wide text-page uppercase">
              {text.translation}
            </span>
            <span className="font-semibold">{example.translation}</span>
          </p>
          <div className="relative flex flex-wrap gap-2">
            <SpokenTextButton
              spokenText={example.sentence}
              languageCode={languageCode}
              accessibleName={text.listenTo(example.sentence)}
            />
            <SpokenTextButton
              spokenText={example.sentence}
              languageCode={languageCode}
              rate="slow"
              label={UI_TEXT.lesson.speaking.listenSlow}
              accessibleName={`${UI_TEXT.lesson.speaking.listenSlow}: ${example.sentence}`}
            />
          </div>
        </div>
      </section>
    </ExplanationLayout>
  );
}
