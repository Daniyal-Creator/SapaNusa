import { ListChecks, PenLine } from "lucide-react";
import {
  ExplanationHeading,
  ExplanationLayout,
  type ExplanationOverviewItem,
} from "@/components/lesson/explanation-layout";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { AksaraExplanation as AksaraExplanationContent } from "@/lib/validators/aksara-explanation";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.explanation;
const lessonText = UI_TEXT.lesson.explanation;

type AksaraExplanationProps = {
  title: string;
  content: AksaraExplanationContent;
  languageCode: LanguageCode;
  questionCount?: number;
  actionLabel: string;
  onAction: () => void;
  backHref: string;
};

export function AksaraExplanation({
  title,
  content: { text: explanation, examples, note },
  languageCode,
  questionCount,
  actionLabel,
  onAction,
  backHref,
}: AksaraExplanationProps) {
  const overview: ExplanationOverviewItem[] = [
    {
      icon: PenLine,
      label: text.exampleCount(examples.length),
      tone: "teal",
    },
  ];
  if (questionCount) {
    overview.push({
      icon: ListChecks,
      label: lessonText.questionCount(questionCount),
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
        aria-labelledby="aksara-examples-heading"
        className="flex flex-col gap-3"
      >
        <ExplanationHeading
          id="aksara-examples-heading"
          icon={PenLine}
          tone="teal"
        >
          {text.examples}
        </ExplanationHeading>
        <p className="text-muted">{text.examplesIntro}</p>
        <ul className="grid grid-cols-2 gap-3">
          {examples.map(({ latin, meaning, aksara }) => (
            <li
              key={latin}
              className="card flex flex-col items-center gap-1 rounded-2xl px-3 py-4 text-center"
            >
              <AksaraText
                languageCode={languageCode}
                className="text-5xl leading-tight font-semibold text-primary"
              >
                {aksara}
              </AksaraText>
              <p
                lang={languageCode}
                className="font-heading text-xl font-extrabold"
              >
                {latin}
              </p>
              <p className="text-sm text-muted">{meaning}</p>
            </li>
          ))}
        </ul>
      </section>
    </ExplanationLayout>
  );
}
