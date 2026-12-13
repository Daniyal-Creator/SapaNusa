"use client";

import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { LessonExplanation as LessonExplanationContent } from "@/lib/validators/lesson-explanation";
import { ExplanationLayout } from "./explanation-layout";
import { ListenButton } from "./listen-button";

const text = UI_TEXT.lesson.explanation;
const VOCABULARY_HEADING_ID = "lesson-vocabulary-heading";

type SpokenTextButtonProps = {
  spokenText: string;
  languageCode: LanguageCode;
  iconOnly?: boolean;
};

// Tiap tombol punya pemutarnya sendiri, jadi status "memutar" hanya tampil di tombol yang ditekan.
function SpokenTextButton({
  spokenText,
  languageCode,
  iconOnly,
}: SpokenTextButtonProps) {
  const speech = useSpeechPlayback();

  return (
    <ListenButton
      status={speech.status}
      accessibleName={text.listenTo(spokenText)}
      iconOnly={iconOnly}
      onListen={() =>
        speech.play({ text: spokenText, languageCode, rate: "normal" })
      }
    />
  );
}

type LessonExplanationProps = {
  title: string;
  content: LessonExplanationContent;
  languageCode: LanguageCode;
  actionLabel: string;
  onAction: () => void;
  backHref: string;
};

export function LessonExplanation({
  title,
  content: { explanation, words, example, note },
  languageCode,
  actionLabel,
  onAction,
  backHref,
}: LessonExplanationProps) {
  return (
    <ExplanationLayout
      title={title}
      explanation={explanation}
      note={note}
      actionLabel={actionLabel}
      onAction={onAction}
      backHref={backHref}
    >
      <section className="flex flex-col gap-3">
        <h2 id={VOCABULARY_HEADING_ID} className="text-xl">
          {text.vocabulary}
        </h2>
        <p>{text.vocabularyIntro}</p>
        <div className="card overflow-hidden">
          <table
            aria-labelledby={VOCABULARY_HEADING_ID}
            className="w-full border-collapse text-left"
          >
            <thead className="bg-surface text-sm font-extrabold">
              <tr>
                <th scope="col" className="px-3 py-2">
                  {text.vocabulary}
                </th>
                <th scope="col" className="px-3 py-2">
                  {text.meaning}
                </th>
                <th scope="col" className="w-14 px-2 py-2">
                  <span className="sr-only">{text.sound}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {words.map(({ word, meaning }) => (
                <tr key={word} className="border-t border-surface-strong">
                  <th
                    scope="row"
                    lang={languageCode}
                    className="px-3 py-2 font-extrabold"
                  >
                    {word}
                  </th>
                  <td className="px-3 py-2">{meaning}</td>
                  <td className="px-2 py-1">
                    <SpokenTextButton
                      spokenText={word}
                      languageCode={languageCode}
                      iconOnly
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl">{text.example}</h2>
        <div className="card flex flex-col gap-2 p-4">
          <p lang={languageCode} className="text-lg font-extrabold">
            {example.sentence}
          </p>
          <p className="text-muted">{example.translation}</p>
          <SpokenTextButton
            spokenText={example.sentence}
            languageCode={languageCode}
          />
        </div>
      </section>
    </ExplanationLayout>
  );
}
