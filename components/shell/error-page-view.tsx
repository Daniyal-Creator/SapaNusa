"use client";

import { Home, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { Logo } from "@/components/shell/logo";
import {
  ERROR_TALK_DURATION_MS,
  getErrorHomeHref,
  getErrorMascotReaction,
} from "@/lib/error-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import {
  ErrorHillsideBackdrop,
  ErrorMegaMendungClouds,
  ErrorStoneLedge,
  ErrorWoodenSignpost,
} from "./error-scene-art";

type ErrorPageViewProps = {
  title: string;
  description: string;
  bubbles: readonly [string, string, string];
  retryLabel?: string;
  homeLabel: string;
  inAppShell?: boolean;
  onRetry?: () => void;
};

export function ErrorPageView({
  title,
  description,
  bubbles,
  retryLabel,
  homeLabel,
  inAppShell = false,
  onRetry,
}: ErrorPageViewProps) {
  const [tapCount, setTapCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const reaction = getErrorMascotReaction(tapCount);
  const homeHref = getErrorHomeHref(inAppShell);
  const activeBubble = bubbles[reaction.bubbleIndex];

  function handleNusaTap() {
    setTapCount((count) => count + 1);
  }

  function handleRetry() {
    if (!onRetry) return;
    setIsRetrying(true);
    onRetry();
  }

  return (
    <div
      className={`relative isolate flex w-full flex-1 flex-col overflow-hidden bg-page text-heading ${
        inAppShell
          ? "min-h-[calc(100dvh-6rem)] lg:min-h-dvh lg:pl-sidebar-offset"
          : "min-h-dvh"
      }`}
    >
      <ErrorMegaMendungClouds />
      <ErrorHillsideBackdrop />

      <header
        className={`relative z-10 mx-auto flex w-full max-w-content items-center px-5 pt-5 sm:px-8 sm:pt-7 ${
          inAppShell ? "lg:hidden" : ""
        }`}
      >
        <Logo href={homeHref} className="inline-flex" />
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-content flex-1 items-center gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10 lg:py-12">
        {/* Kolom kiri: judul ramah, deskripsi singkat, dan tombol aksi */}
        <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="max-w-lg font-heading text-4xl leading-[1.08] font-extrabold tracking-tight text-heading sm:text-5xl lg:text-[3.25rem]">
            {title}
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed font-medium text-muted sm:text-lg">
            {description}
          </p>

          <div className="mt-7 flex w-full max-w-[270px] flex-col gap-3">
            {onRetry && retryLabel ? (
              <>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-primary bg-gradient-to-b from-gold-light via-gold to-[#f39e14] px-6 font-heading text-lg font-extrabold text-heading shadow-[0_4px_0_var(--color-map-mid)] transition duration-100 ease-out hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-heading active:translate-y-0.5 active:shadow-none"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={`size-5 shrink-0 ${isRetrying ? "motion-safe:animate-spin" : ""}`}
                  />
                  {retryLabel}
                </button>
                <Link
                  href={homeHref}
                  className="inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full border-2 border-primary bg-card/95 px-6 font-heading text-base font-extrabold text-heading shadow-[0_3px_0_var(--color-card-shadow)] transition duration-100 ease-out hover:bg-surface focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-heading active:translate-y-0.5 active:shadow-none"
                >
                  <Home aria-hidden="true" className="size-5 shrink-0" />
                  {homeLabel}
                </Link>
              </>
            ) : (
              <Link
                href={homeHref}
                className="inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full border-2 border-primary bg-gradient-to-b from-gold-light via-gold to-[#f39e14] px-6 font-heading text-lg font-extrabold text-heading shadow-[0_4px_0_var(--color-map-mid)] transition duration-100 ease-out hover:brightness-105 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-heading active:translate-y-0.5 active:shadow-none"
              >
                <Home aria-hidden="true" className="size-5 shrink-0" />
                {homeLabel}
              </Link>
            )}
          </div>
        </section>

        {/* Kolom kanan: panggung Nusa ekspresif, balon dialog, tanda tanya, dan penunjuk arah kayu */}
        <section className="relative mx-auto flex w-full max-w-[430px] flex-col items-center pt-10 lg:max-w-[480px] lg:pt-6">
          {/* Balon ucapan Nusa */}
          <div
            key={tapCount}
            aria-live="polite"
            className="relative z-20 -mb-3 -ml-14 rounded-full border-2 border-border-deco bg-card px-5 py-2.5 text-center font-heading text-base font-extrabold text-heading shadow-card motion-safe:animate-speech-pop sm:-ml-20 sm:px-6 sm:py-3 sm:text-lg"
          >
            <span>{activeBubble}</span>
            <span
              aria-hidden="true"
              className="absolute right-8 -bottom-2.5 size-4 rotate-45 border-r-2 border-b-2 border-border-deco bg-card"
            />
          </div>

          <div className="relative flex w-full items-end justify-center">
            {/* Penunjuk arah kayu di sebelah kiri Nusa */}
            <ErrorWoodenSignpost className="relative z-10 -mr-7 mb-7 w-20 shrink-0 -rotate-3 sm:-mr-8 sm:mb-9 sm:w-24" />

            {/* Nusa ekspresif interaktif + tanda tanya melayang */}
            <div className="relative z-20 flex flex-col items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-3 -right-3 flex items-start gap-1 text-heading motion-safe:animate-nusa-float sm:top-4 sm:-right-5"
              >
                <span className="font-heading text-4xl leading-none font-extrabold drop-shadow-xs sm:text-5xl">
                  ?
                </span>
                <svg
                  viewBox="0 0 24 28"
                  fill="none"
                  className="mt-2 w-4 text-primary sm:w-5"
                >
                  <path
                    d="M4 12L17 4M6 21L19 18"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <button
                type="button"
                onClick={handleNusaTap}
                aria-label={UI_TEXT.error.nusaTapLabel}
                className="group relative cursor-pointer rounded-3xl transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-heading active:scale-[0.98]"
              >
                <ExpressiveNusa
                  outfit="jawa"
                  pose={reaction.pose}
                  cue={reaction.cue}
                  reactionKey={`error-${tapCount}`}
                  talkDurationMs={ERROR_TALK_DURATION_MS}
                  className="w-52 sm:w-64 lg:w-72"
                />
              </button>
            </div>
          </div>

          {/* Undakan batu hangat tepat di bawah kaki Nusa */}
          <ErrorStoneLedge className="-mt-10 w-72 sm:-mt-12 sm:w-88 lg:w-96" />
        </section>
      </main>
    </div>
  );
}
