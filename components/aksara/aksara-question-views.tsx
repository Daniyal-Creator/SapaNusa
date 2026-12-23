import { ArrangeBoard } from "@/components/lesson/arrange-board";
import { OptionGrid } from "@/components/lesson/option-grid";
import { QuestionBubble } from "@/components/lesson/question-bubble";
import type { QuestionFeedback } from "@/components/lesson/question-view-props";
import type { AksaraDraft } from "@/lib/aksara/check-answer";
import { joinTyped } from "@/lib/aksara/check-answer";
import type {
  AksaraQuestion,
  ArrangeAksaraQuestion,
  PickGlyphQuestion,
  RecognizeQuestion,
  WriteQuestion,
} from "@/lib/aksara/types";
import type { AksaraKeyboardToggle } from "@/hooks/use-aksara-keyboard-toggle";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText, aksaraTextProps } from "./aksara-text";
import { AksaraWritingSheet } from "./aksara-writing-sheet";

const text = UI_TEXT.aksara.lesson;
// Tanda seru diperlukan karena ukuran teks bawaan AnswerOption selalu menang atas ukuran ini.
const AKSARA_OPTION_CLASSES = "text-3xl! font-semibold";

type AksaraViewProps<TQuestion> = {
  question: TQuestion;
  languageCode: LanguageCode;
  draft: AksaraDraft;
  onDraftChange: (draft: AksaraDraft) => void;
  feedback: QuestionFeedback;
  keyboard: AksaraKeyboardToggle;
};

export function AksaraQuestionView({
  question,
  ...viewProps
}: AksaraViewProps<AksaraQuestion>) {
  switch (question.type) {
    case "recognize":
      return <RecognizeView question={question} {...viewProps} />;
    case "pick":
      return <PickView question={question} {...viewProps} />;
    case "write":
      return <WriteView question={question} {...viewProps} />;
    case "arrange":
      return <AksaraArrangeView question={question} {...viewProps} />;
  }
}

function RecognizeView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: AksaraViewProps<RecognizeQuestion>) {
  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <AksaraText
          languageCode={languageCode}
          className="text-6xl leading-snug font-semibold"
        >
          {question.glyph}
        </AksaraText>
      </QuestionBubble>
      <OptionGrid
        options={question.options}
        selectedIndex={draft.optionIndex}
        correctIndex={question.answerIndex}
        feedback={feedback}
        onSelect={(optionIndex) => onDraftChange({ ...draft, optionIndex })}
      />
    </>
  );
}

function PickView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: AksaraViewProps<PickGlyphQuestion>) {
  const fontProps = aksaraTextProps(languageCode);
  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="font-heading text-4xl leading-tight font-extrabold">
          {question.latin}
        </p>
      </QuestionBubble>
      <OptionGrid
        options={question.options}
        lang={fontProps.lang}
        optionClassName={`${fontProps.className} ${AKSARA_OPTION_CLASSES}`}
        selectedIndex={draft.optionIndex}
        correctIndex={question.answerIndex}
        feedback={feedback}
        onSelect={(optionIndex) => onDraftChange({ ...draft, optionIndex })}
      />
    </>
  );
}

const WRITING_TONE_CLASSES = {
  answering: "border-dashed border-border-deco bg-card",
  correct: "border-solid border-success bg-success-tint",
  wrong: "border-solid border-danger bg-danger-tint",
};

function getWritingTone(feedback: QuestionFeedback) {
  if (feedback === null) return "answering";
  return feedback.isCorrect ? "correct" : "wrong";
}

// Tulisan diketik lewat keyboard aksara; kolom ini membukanya saat diketuk di HP dan tablet.
function WriteView({
  question,
  languageCode,
  draft,
  feedback,
  keyboard,
}: AksaraViewProps<WriteQuestion>) {
  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="font-heading text-4xl leading-tight font-extrabold">
          {question.latin}
        </p>
        {question.meaning && (
          <p className="text-sm font-semibold text-muted">
            {text.meaning(question.meaning)}
          </p>
        )}
      </QuestionBubble>
      <AksaraWritingSheet
        languageCode={languageCode}
        written={joinTyped(draft.typed)}
        size="compact"
        isActive={keyboard.isOpen}
        onActivate={feedback === null ? keyboard.open : undefined}
        toneClassName={WRITING_TONE_CLASSES[getWritingTone(feedback)]}
      />
    </>
  );
}

function AksaraArrangeView({
  question,
  languageCode,
  draft,
  onDraftChange,
  feedback,
}: AksaraViewProps<ArrangeAksaraQuestion>) {
  const fontProps = aksaraTextProps(languageCode);
  return (
    <>
      <QuestionBubble languageCode={languageCode} feedback={feedback}>
        <p className="font-heading text-3xl leading-tight font-extrabold">
          {question.latin}
        </p>
        <p className="text-sm font-semibold text-muted">
          {text.meaning(question.meaning)}
        </p>
      </QuestionBubble>
      <ArrangeBoard
        pieces={question.pieces}
        placed={draft.pieceIndexes}
        feedback={feedback}
        onPlacedChange={(pieceIndexes) =>
          onDraftChange({ ...draft, pieceIndexes })
        }
        pieceLang={fontProps.lang}
        pieceClassName={`${fontProps.className} text-2xl`}
      />
    </>
  );
}
