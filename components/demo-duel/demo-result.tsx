"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { Button, buttonClassName } from "@/components/ui/button";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { getDemoOutcome, type DemoDuelState } from "@/lib/game/demo-duel";
import { withPreferredLanguage } from "@/lib/language-query";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel.result;

type DemoResultProps = {
  language: RegionalLanguage;
  nusaOutfit: NusaOutfit;
  scores: DemoDuelState["scores"];
  onPlayAgain: () => void;
  onChangeLanguage: () => void;
};

export function DemoResult({
  language,
  nusaOutfit,
  scores,
  onPlayAgain,
  onChangeLanguage,
}: DemoResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const outcome = getDemoOutcome(scores);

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

      <div className="flex w-full flex-col gap-3">
        <Link
          href={withPreferredLanguage(SIGN_UP_PATH, language.code)}
          className={buttonClassName()}
        >
          {text.signUp}
        </Link>
        <Button variant="secondary" onClick={onPlayAgain}>
          {text.playAgain}
        </Button>
        <Button variant="secondary" onClick={onChangeLanguage}>
          {text.changeLanguage}
        </Button>
      </div>
      <p className="text-sm text-muted">{text.notSaved}</p>
    </section>
  );
}
