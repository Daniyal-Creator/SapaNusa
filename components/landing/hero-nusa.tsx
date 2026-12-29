"use client";

import type { PointerEvent } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { HeroGreeting, HeroLanguageCode } from "@/lib/landing-greetings";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./landing-motion.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Cukup untuk tiga pantulan gembira (3 × 420 ms) lalu kembali diam dengan mulus.
const CHEER_DURATION_MS = 2000;
const WELCOME_CHEER = 0;
const HERO_OUTFITS: Record<HeroLanguageCode, NusaOutfit> = {
  jv: "jawa",
  su: "sunda",
};

type HeroNusaProps = {
  greeting: HeroGreeting;
};

// Nusa di peta mini hero: menyambut gembira saat halaman dibuka, lalu melambai dan berganti
// baju adat tiap kali pin bahasa dipilih. Disentuh, diketuk, atau disorot mouse, ia gembira lagi.
// Gelembungnya diumumkan pembaca layar saat sapaan berganti.
export function HeroNusa({ greeting }: HeroNusaProps) {
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const [cheerKey, setCheerKey] = useExpiringState<number>(
    CHEER_DURATION_MS,
    WELCOME_CHEER,
  );
  const isCheering = cheerKey !== null && !isMotionReduced;

  function cheer() {
    setCheerKey(performance.now());
  }

  // Sentuhan sudah memicu klik; hanya sorotan mouse yang ditangani di sini supaya tidak terpicu dua kali.
  function cheerOnHover(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse") cheer();
  }

  return (
    // Di HP digeser 8 px supaya tangan yang terentang tidak tertutup label pin Sunda.
    <div className="relative left-2 flex flex-col items-center sm:left-0">
      <p aria-live="polite" className="relative z-20 mb-1">
        <span
          key={greeting.code}
          className={`flex flex-col items-center rounded-2xl border-2 border-heading bg-card px-4 py-1.5 shadow-card sm:flex-row sm:items-baseline sm:gap-2 ${styles.bubblePop}`}
        >
          <span className="font-heading text-lg font-extrabold whitespace-nowrap text-heading sm:text-xl md:text-2xl">
            {greeting.phrase}!
          </span>
          <span className="text-xs font-semibold whitespace-nowrap text-muted">
            {UI_TEXT.landing.hero.greetingLabel(greeting.languageName)}
          </span>
          {/* Ekor gelembung menunjuk ke Nusa. */}
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 size-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-heading bg-card"
          />
        </span>
      </p>
      <button
        type="button"
        aria-label={UI_TEXT.nusa[greeting.code]}
        onClick={cheer}
        onPointerEnter={cheerOnHover}
        className="relative z-10 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heading"
      >
        {/* Lebar dibatasi 288 px: potongan rig 1024² masih tajam di layar retina sampai ukuran ini. */}
        <ExpressiveNusa
          outfit={HERO_OUTFITS[greeting.code]}
          pose={isCheering ? "welcome-cheer" : "welcome-wave"}
          reactionKey={isCheering ? String(cheerKey) : greeting.code}
          className="w-32 sm:w-44 md:w-48 lg:w-52 xl:w-56"
        />
      </button>
    </div>
  );
}
