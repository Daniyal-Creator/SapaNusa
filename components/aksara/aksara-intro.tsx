"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { GROUNDED_NUSA_CLASSES } from "@/components/lesson/lesson-stage";
import { Nusa } from "@/components/nusa/nusa";
import { Button, IconButton } from "@/components/ui/button";
import type { AksaraKey } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.intro;

type AksaraIntroProps = {
  languageCode: LanguageCode;
  keys: AksaraKey[];
  onFinish: () => void;
};

/** Kartu kenalan: satu aksara baru per kartu sebelum soal dimulai. */
export function AksaraIntro({
  languageCode,
  keys,
  onFinish,
}: AksaraIntroProps) {
  const [index, setIndex] = useState(0);
  const key = keys[index];
  const isLast = index === keys.length - 1;

  return (
    <section
      aria-live="polite"
      className="flex flex-1 flex-col items-center gap-5"
    >
      <p className="text-xs font-extrabold tracking-wider text-primary-active uppercase">
        {text.eyebrow} · {text.counter(index + 1, keys.length)}
      </p>

      <div className="flex w-full items-end justify-center gap-2">
        <Nusa
          outfit={languageCode}
          mood="talk"
          className={`w-24 shrink-0 ${GROUNDED_NUSA_CLASSES}`}
        />
        <article className="card relative flex w-full max-w-xs flex-col items-center gap-2 overflow-hidden px-6 pt-6 pb-5">
          <div
            aria-hidden="true"
            className="ornament-tumpal absolute inset-x-0 top-0 opacity-70"
          />
          <AksaraText
            languageCode={languageCode}
            className="text-8xl leading-tight font-semibold text-primary"
          >
            {key.display}
          </AksaraText>
          <p className="text-sm text-muted">
            {text.readAs}{" "}
            <strong className="font-heading text-2xl text-heading">
              {key.latin}
            </strong>
          </p>
          {key.name && (
            <p className="rounded-full bg-highlight px-3 py-0.5 text-xs font-bold text-primary">
              {text.traditionalName}: {key.name}
            </p>
          )}
        </article>
      </div>

      <div className="flex w-full max-w-sm items-center gap-3">
        <IconButton
          label={text.previous}
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          <ChevronLeft />
        </IconButton>
        <Button
          className="flex-1"
          onClick={isLast ? onFinish : () => setIndex(index + 1)}
        >
          {isLast ? text.startQuestions : text.next}
          {!isLast && <ChevronRight className="size-5" aria-hidden="true" />}
        </Button>
      </div>
    </section>
  );
}
