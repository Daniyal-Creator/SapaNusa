"use client";

import type { PointerEvent } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRotatingIndex } from "@/hooks/use-rotating-index";
import { listHeroGreetings } from "@/lib/landing-greetings";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./landing-motion.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
// Cukup untuk tiga pantulan gembira (3 × 420 ms) lalu kembali diam dengan mulus.
const CHEER_DURATION_MS = 2000;
const WELCOME_CHEER = 0;
// Cukup lama untuk membaca satu sapaan dan melihat Nusa melambai sekali sebelum sapaan berikutnya.
const GREETING_INTERVAL_MS = 3600;
const HERO_GREETINGS = listHeroGreetings();

// Nusa Jawa di hero: menyambut gembira saat halaman dibuka, lalu melambai tiap kali gelembungnya
// berganti sapaan daerah lain. Disentuh, diketuk, atau disorot mouse, ia gembira lagi sebentar.
// Bila gerak dikurangi, sapaan dan Nusa tetap diam.
export function HeroNusa() {
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const greetingIndex = useRotatingIndex(
    HERO_GREETINGS.length,
    GREETING_INTERVAL_MS,
    !isMotionReduced,
  );
  const [cheerKey, setCheerKey] = useExpiringState<number>(
    CHEER_DURATION_MS,
    WELCOME_CHEER,
  );
  const isCheering = cheerKey !== null && !isMotionReduced;
  const greeting = HERO_GREETINGS[greetingIndex];

  function cheer() {
    setCheerKey(performance.now());
  }

  // Sentuhan sudah memicu klik; hanya sorotan mouse yang ditangani di sini supaya tidak terpicu dua kali.
  function cheerOnHover(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse") cheer();
  }

  return (
    <div className="relative flex flex-col items-center">
      <p
        key={greeting.code}
        aria-hidden="true"
        className={`relative z-20 mb-1 flex flex-col items-center rounded-2xl sm:flex-row sm:items-baseline sm:gap-2 border-2 border-heading bg-card px-4 py-2 shadow-card ${styles.bubblePop}`}
      >
        <span className="font-heading text-xl font-extrabold text-heading md:text-2xl">
          {greeting.phrase}! 👋
        </span>
        <span className="text-xs font-semibold text-muted">
          {UI_TEXT.landing.hero.greetingLabel(greeting.languageName)}
        </span>
        {/* Ekor gelembung menunjuk ke Nusa. */}
        <span className="absolute -bottom-2 left-1/2 size-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-heading bg-card" />
      </p>
      <button
        type="button"
        aria-label={UI_TEXT.nusa.jv}
        onClick={cheer}
        onPointerEnter={cheerOnHover}
        className="relative z-10 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-heading"
      >
        {/* Lebar dibatasi 288 px: potongan rig 1024² masih tajam di layar retina sampai ukuran ini. */}
        <ExpressiveNusa
          outfit="jawa"
          pose={isCheering ? "cheer" : "greeting"}
          reactionKey={isCheering ? String(cheerKey) : greeting.code}
          className="w-52 sm:w-60 md:w-72"
        />
      </button>
    </div>
  );
}
