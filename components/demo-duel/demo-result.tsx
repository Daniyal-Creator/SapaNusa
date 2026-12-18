"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { buttonClassName } from "@/components/ui/button";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import {
  getDemoOutcome,
  type DemoDuelState,
  type DemoRecapItem,
} from "@/lib/game/demo-duel";
import { withPreferredLanguage } from "@/lib/language-query";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel.result;

type DemoResultProps = {
  language: RegionalLanguage;
  nusaOutfit: NusaOutfit;
  scores: DemoDuelState["scores"];
  recap: readonly DemoRecapItem[];
};

function RecapList({
  recap,
  languageCode,
}: {
  recap: readonly DemoRecapItem[];
  languageCode: string;
}) {
  return (
    <section className="card w-full px-4 py-4 text-left">
      <h2 className="text-lg">{text.recapHeading}</h2>
      <ul className="mt-3 flex flex-col gap-2.5">
        {recap.map(({ prompt, meaning, isPlayerCorrect }) => (
          <li
            key={prompt}
            className="flex items-start gap-3 rounded-2xl bg-surface px-3 py-2.5"
          >
            <span
              aria-hidden
              className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-page ${isPlayerCorrect ? "bg-success" : "bg-danger"}`}
            >
              {isPlayerCorrect ? <Check size={16} /> : <X size={16} />}
            </span>
            <div className="min-w-0">
              <p lang={languageCode} className="font-bold text-heading">
                {prompt}
              </p>
              <p className="text-sm text-muted">{meaning}</p>
              <p className="sr-only">
                {isPlayerCorrect
                  ? text.recapMark.correct
                  : text.recapMark.wrong}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DemoResult({
  language,
  nusaOutfit,
  scores,
  recap,
}: DemoResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const outcome = getDemoOutcome(scores);
  const signUpHref = withPreferredLanguage(SIGN_UP_PATH, language.code);

  // Layar berganti tanpa navigasi, jadi fokus dipindah ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <section className="flex flex-col items-center gap-4 text-center">
      <Nusa
        outfit={nusaOutfit}
        mood={outcome === "lose" ? "happy" : "wave"}
        className="w-28 md:w-36"
      />
      <h1 ref={titleRef} tabIndex={-1} className="text-4xl outline-none">
        {text.title[outcome]}
      </h1>
      <p className="rounded-full bg-gold px-5 py-1.5 text-lg font-extrabold text-heading">
        {text.finalScore(scores.player, scores.nusa)}
      </p>
      <p className="text-muted">{text.description[outcome]}</p>

      <RecapList recap={recap} languageCode={language.code} />

      <div className="flex w-full flex-col gap-3">
        <Link href={signUpHref} className={buttonClassName()}>
          {text.signUp}
        </Link>
        <Link href={signUpHref} className={buttonClassName("secondary")}>
          {text.playAgain}
        </Link>
      </div>
      <p className="text-sm text-muted">{text.notSaved}</p>
    </section>
  );
}
