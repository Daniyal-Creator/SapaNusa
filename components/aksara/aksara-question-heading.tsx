import { QuestionTitle } from "@/components/lesson/question-title";
import type { AksaraQuestion } from "@/lib/aksara/types";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.aksara.lesson;
const lessonText = UI_TEXT.lesson;

function getInstruction(question: AksaraQuestion) {
  switch (question.type) {
    case "recognize":
      return text.instruction.recognize;
    case "pick":
      return text.instruction.pick(question.latin);
    case "write":
      return text.instruction.write;
    case "arrange":
      return text.instruction.arrange;
  }
}

type AksaraQuestionHeadingProps = {
  question: AksaraQuestion;
  number: number;
  total: number;
};

export function AksaraQuestionHeading({
  question,
  number,
  total,
}: AksaraQuestionHeadingProps) {
  return (
    <QuestionTitle
      eyebrow={`${text.typeLabel[question.type]} · ${lessonText.questionNumber(number, total)}`}
      instruction={getInstruction(question)}
    />
  );
}
