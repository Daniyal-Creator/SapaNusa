import type { TapQuestion } from "@/lib/validators/question";
import { ArrangeView } from "./arrange-view";
import { FillBlankView } from "./fill-blank-view";
import { MultipleChoiceView } from "./multiple-choice-view";
import type { QuestionViewProps } from "./question-view-props";

export function QuestionView({
  question,
  ...viewProps
}: QuestionViewProps<TapQuestion>) {
  switch (question.type) {
    case "multiple_choice":
      return <MultipleChoiceView question={question} {...viewProps} />;
    case "arrange":
      return <ArrangeView question={question} {...viewProps} />;
    case "fill_blank":
      return <FillBlankView question={question} {...viewProps} />;
  }
}
