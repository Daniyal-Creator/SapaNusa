"use client";

import { Lightbulb } from "lucide-react";
import type { CSSProperties } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRotatingIndex } from "@/hooks/use-rotating-index";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./mascot-backdrop.module.css";

const text = UI_TEXT.onboarding;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Cukup lama untuk membaca satu fakta dengan santai sebelum berganti.
const FACT_INTERVAL_MS = 7000;
const LANGUAGE_FACTS = REGIONAL_LANGUAGES.map(({ code, name, fact }) => ({
  code,
  name,
  fact,
}));

type StickerStyle = CSSProperties & { "--float-delay": string };

// Tiap stiker mulai melayang di waktu berbeda supaya gerakannya tidak serempak.
function floatDelayStyle(delay: string): StickerStyle {
  return { "--float-delay": delay };
}

// Posisi stiker diatur tangan supaya tersebar di sekitar kartu fakta tanpa menutupinya.
const GREETING_STICKERS = [
  {
    greeting: text.spoken.greetings.su,
    className: "top-0 left-0 -rotate-6 bg-teal/15",
    delay: "0s",
  },
  {
    greeting: text.spoken.greetings.btk,
    className: "top-2 right-2 rotate-6 bg-plum/15",
    delay: "1.2s",
  },
  {
    greeting: text.spoken.greetings.jv,
    className: "bottom-0 left-6 rotate-3 bg-highlight",
    delay: "2.1s",
  },
  {
    greeting: text.spoken.greetings.ban,
    className: "right-0 bottom-3 -rotate-3 bg-cta/15",
    delay: "0.6s",
  },
] as const;

// Hanya hiasan, jadi disembunyikan dari pembaca layar; isi pentingnya tetap ada di balon Nusa.
export function MascotBackdrop() {
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const factIndex = useRotatingIndex(
    LANGUAGE_FACTS.length,
    FACT_INTERVAL_MS,
    !isMotionReduced,
  );
  const { code, name, fact } = LANGUAGE_FACTS[factIndex];

  return (
    <div
      aria-hidden="true"
      className="relative hidden w-full max-w-sm flex-1 items-center justify-center py-16 lg:flex"
    >
      {GREETING_STICKERS.map(({ greeting, className, delay }) => (
        <span
          key={greeting}
          style={floatDelayStyle(delay)}
          className={`absolute rounded-xl border-[1.5px] border-border-deco px-3 py-1.5 text-sm font-bold text-heading italic shadow-card ${className} ${styles.sticker}`}
        >
          {greeting}
        </span>
      ))}
      <div
        key={code}
        className={`relative w-full max-w-72 rounded-2xl border-2 border-dashed border-border-deco bg-card/90 px-4 py-3 ${styles.fact}`}
      >
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-cta-dark uppercase">
          <Lightbulb className="size-4" />
          {text.mascot.factHeading} · {name}
        </p>
        <p className="mt-1 text-sm leading-snug font-semibold text-heading">
          {fact}
        </p>
      </div>
    </div>
  );
}
