"use client";

import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { MultipleChoiceQuestion } from "@/lib/validators/question";
import { ListenButton } from "./listen-button";
import { OptionGrid } from "./option-grid";
import { QuestionBubble } from "./question-bubble";
import type { QuestionViewProps } from "./question-view-props";

export function MultipleChoiceView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: QuestionViewProps<MultipleChoiceQuestion>) {
  const speech = useSpeechPlayback();
  const showsRegionalPrompt = question.payload.direction === "to-indonesian";

  return (
    <>
      <QuestionBubble
        languageCode={languageCode}
        feedback={feedback}
        isTalking={speech.status === "playing"}
      >
        <p
          lang={showsRegionalPrompt ? languageCode : undefined}
          className="font-heading text-3xl leading-tight font-extrabold lg:text-5xl"
        >
          {question.prompt}
        </p>
        {showsRegionalPrompt && (
          <ListenButton
            status={speech.status}
            onListen={() =>
              speech.play({
                text: question.prompt,
                languageCode,
                rate: "normal",
              })
            }
          />
        )}
      </QuestionBubble>
      <OptionGrid
        options={question.payload.options}
        lang={showsRegionalPrompt ? undefined : languageCode}
        selectedIndex={draft.optionIndex}
        correctIndex={question.answer.optionIndex}
        feedback={feedback}
        onSelect={(optionIndex) => onDraftChange({ ...draft, optionIndex })}
      />
    </>
  );
}
