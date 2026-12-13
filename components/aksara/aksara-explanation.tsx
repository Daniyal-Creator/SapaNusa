import { ExplanationLayout } from "@/components/lesson/explanation-layout";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { AksaraExplanation as AksaraExplanationContent } from "@/lib/validators/aksara-explanation";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.explanation;

type AksaraExplanationProps = {
  title: string;
  content: AksaraExplanationContent;
  languageCode: LanguageCode;
  actionLabel: string;
  onAction: () => void;
  backHref: string;
};

export function AksaraExplanation({
  title,
  content: { text: explanation, examples, note },
  languageCode,
  actionLabel,
  onAction,
  backHref,
}: AksaraExplanationProps) {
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
        <h2 className="text-xl">{text.examples}</h2>
        <p>{text.examplesIntro}</p>
        <ul className="grid grid-cols-2 gap-3">
          {examples.map(({ latin, meaning, aksara }) => (
            <li
              key={latin}
              className="card flex flex-col items-center gap-1 px-3 py-4 text-center"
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
