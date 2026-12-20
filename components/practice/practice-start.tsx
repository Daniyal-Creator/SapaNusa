import { Keyboard, Mic, Sparkles } from "lucide-react";
import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import type { LanguageCode } from "@/lib/languages";
import {
  PRACTICE_METHODS,
  type PracticeMethod,
} from "@/lib/tutor/practice-session";
import { FREE_TOPIC_FOR_NUSA } from "@/lib/tutor/practice-topics";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.practice;
const METHOD_ICONS = { voice: Mic, text: Keyboard } as const;

type PracticeStartProps = {
  languageCode: LanguageCode;
  topics: string[];
  method: PracticeMethod;
  onMethodChange: (method: PracticeMethod) => void;
  onTopicChosen: (topic: string) => void;
};

// Ketukan topik juga membuka izin peramban untuk memutar suara Nusa.
export function PracticeStart({
  languageCode,
  topics,
  method,
  onMethodChange,
  onTopicChosen,
}: PracticeStartProps) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 py-8">
      <Link href="/main" className="text-sm font-bold text-primary">
        ← {text.back}
      </Link>
      <div className="flex flex-col items-center gap-3 text-center">
        <Nusa outfit={languageCode} mood="wave" className="w-28" />
        <h1 className="text-3xl">{text.title}</h1>
        <p className="text-muted">{text.intro}</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-lg font-bold">{text.methodLabel}</legend>
        {PRACTICE_METHODS.map((option) => {
          const Icon = METHOD_ICONS[option];
          return (
            <label
              key={option}
              className="card flex cursor-pointer items-center gap-3 p-3 has-checked:border-primary has-checked:bg-highlight"
            >
              <input
                type="radio"
                name="practice-method"
                value={option}
                checked={method === option}
                onChange={() => onMethodChange(option)}
                className="sr-only"
              />
              <Icon className="size-6 shrink-0 text-primary" />
              <span className="flex flex-col">
                <span className="font-bold">{text.methods[option]}</span>
                <span className="text-sm text-muted">
                  {text.methodHints[option]}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <section className="flex flex-col gap-2">
        <h2 className="text-lg">{text.topicHeading}</h2>
        <ul className="flex flex-col gap-2">
          {topics.map((topic) => (
            <li key={topic}>
              <button
                type="button"
                onClick={() => onTopicChosen(topic)}
                className="card w-full p-3 text-left font-bold hover:bg-highlight"
              >
                {topic}
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => onTopicChosen(FREE_TOPIC_FOR_NUSA)}
              className="card flex w-full items-center gap-2 p-3 text-left font-bold hover:bg-highlight"
            >
              <Sparkles className="size-5 text-gold" />
              {text.freeTopic}
            </button>
          </li>
        </ul>
      </section>
    </main>
  );
}
