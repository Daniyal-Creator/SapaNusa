import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import type { LanguageCode } from "@/lib/languages";
import type { PracticeMethod } from "@/lib/tutor/practice-session";
import { FREE_TOPIC_FOR_NUSA } from "@/lib/tutor/practice-topics";
import { UI_TEXT } from "@/lib/ui-text";
import { getUnitTheme } from "@/lib/unit-theme";
import { PracticeBackdrop } from "./practice-backdrop";
import { PracticeMethodPicker } from "./practice-method-picker";
import { PracticeTopicCard } from "./practice-topic-card";

const text = UI_TEXT.practice;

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
    <div className="relative isolate min-h-dvh overflow-hidden">
      <PracticeBackdrop />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-6 pb-40 sm:px-6 sm:pt-8 lg:gap-6 lg:pt-6 lg:pb-52">
        {/* Tombol pil yang sama dengan tombol Kembali di ruang tunggu, supaya jelas terlihat di atas latar. */}
        <Link
          href="/main"
          className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full border-2 border-primary bg-card px-5 text-base font-extrabold text-primary shadow-[0_4px_0_var(--color-heading)] transition hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:translate-y-0.5 active:shadow-none"
        >
          <ArrowLeft aria-hidden="true" className="size-5 shrink-0" />
          {text.back}
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
          <PracticeIntroBanner languageCode={languageCode} />
          <PracticeMethodPicker
            method={method}
            onMethodChange={onMethodChange}
          />
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="text-xl">{text.topicHeading}</h2>
          {/* Di desktop "Bebas" ikut sebaris dengan topik lain agar semua pilihan terlihat tanpa menggulir. */}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topics.map((topic, index) => {
              const theme = getUnitTheme(topic);
              return (
                <li key={topic}>
                  <PracticeTopicCard
                    theme={theme}
                    label={text.topicLabel(index + 1)}
                    title={topic}
                    hint={text.topicHints[theme]}
                    onChoose={() => onTopicChosen(topic)}
                  />
                </li>
              );
            })}
            <li className="sm:col-span-full lg:col-span-1">
              <PracticeTopicCard
                theme="free"
                layout="wide"
                label={text.freeTopicLabel}
                title={text.freeTopic}
                hint={text.freeTopicHint}
                onChoose={() => onTopicChosen(FREE_TOPIC_FOR_NUSA)}
              />
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}

function PracticeIntroBanner({ languageCode }: { languageCode: LanguageCode }) {
  return (
    <header className="relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border-2 border-border-deco bg-surface px-5 pt-6 pb-8 text-center shadow-card sm:flex-row sm:text-left">
      <div
        aria-hidden="true"
        className="ornament-kawung absolute inset-y-0 right-0 w-1/2 [mask-image:linear-gradient(to_left,black,transparent)] opacity-25"
      />
      <Nusa
        outfit={languageCode}
        mood="wave"
        className="relative w-28 shrink-0 sm:w-36"
      />
      <div className="relative flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">{text.title}</h1>
        <p className="text-muted">{text.intro}</p>
      </div>
      <div
        aria-hidden="true"
        className="ornament-tumpal absolute inset-x-0 bottom-0"
      />
    </header>
  );
}
