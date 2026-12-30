"use client";

import {
  ArrowRight,
  ChevronLeft,
  Footprints,
  Lightbulb,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { Button } from "@/components/ui/button";
import { Gunungan, MegaMendung } from "@/components/ui/ornaments";
import { PaperCorners, PaperOrnament } from "@/components/ui/paper-scroll";
import { Ribbon } from "@/components/ui/ribbon";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LessonBackdrop } from "./lesson-backdrop";
import { LessonPanel } from "./lesson-panel";
import { GROUNDED_NUSA_CLASSES, LESSON_COLUMN_CLASSES } from "./lesson-stage";

const text = UI_TEXT.lesson.explanation;

export type ExplanationTone = "teal" | "plum" | "terracotta" | "gold";

/** Warna lencana ikon dan aksen kartu, supaya tiap bagian Penjelasan punya warnanya sendiri. */
export const TONE_CLASSES: Record<
  ExplanationTone,
  { badge: string; tint: string; stripe: string }
> = {
  teal: {
    badge: "bg-teal text-page",
    tint: "bg-teal/10 text-teal-dark",
    stripe: "border-l-teal",
  },
  plum: {
    badge: "bg-plum text-page",
    tint: "bg-plum/10 text-plum-dark",
    stripe: "border-l-plum",
  },
  terracotta: {
    badge: "bg-terracotta text-page",
    tint: "bg-terracotta/10 text-bronze-dark",
    stripe: "border-l-terracotta",
  },
  gold: {
    badge: "bg-gold text-heading",
    tint: "bg-gold/20 text-heading",
    stripe: "border-l-gold",
  },
};

const TIP_TONES: ExplanationTone[] = ["teal", "plum", "terracotta"];

/** Jeda muncul bertahap untuk kartu ke-n. */
export function staggerStyle(index: number): CSSProperties {
  return { animationDelay: `${0.08 * index}s` };
}

type ExplanationHeadingProps = {
  id: string;
  icon: LucideIcon;
  tone: ExplanationTone;
  children: ReactNode;
};

/** Judul bagian dengan lencana ikon berwarna. */
export function ExplanationHeading({
  id,
  icon: Icon,
  tone,
  children,
}: ExplanationHeadingProps) {
  return (
    <h2 id={id} className="flex items-center gap-2.5 text-xl">
      <span
        aria-hidden="true"
        className={`flex size-9 shrink-0 -rotate-6 items-center justify-center rounded-xl shadow-card ${TONE_CLASSES[tone].badge}`}
      >
        <Icon className="size-5" />
      </span>
      {children}
    </h2>
  );
}

export type ExplanationOverviewItem = {
  icon: LucideIcon;
  label: string;
  tone: ExplanationTone;
};

type ExplanationLayoutProps = {
  title: string;
  languageCode: LanguageCode;
  explanation: string;
  note?: string;
  /** Ringkasan isi Pelajaran, misalnya jumlah kosakata dan soal. */
  overview: ExplanationOverviewItem[];
  tips: readonly string[];
  actionLabel: string;
  onAction: () => void;
  backHref: string;
  children: ReactNode;
};

/**
 * Kerangka bersama Penjelasan, dengan pemandangan dan Nusa yang sama seperti halaman Soal.
 * Panel dihias seperti lembar naskah: pita judul, sulur di sudut, awan mega mendung dan gunungan di sisinya.
 */
export function ExplanationLayout({
  title,
  languageCode,
  explanation,
  note,
  overview,
  tips,
  actionLabel,
  onAction,
  backHref,
  children,
}: ExplanationLayoutProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul Penjelasan.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <LessonBackdrop languageCode={languageCode} />
      <main
        className={`${LESSON_COLUMN_CLASSES} flex flex-1 flex-col gap-3 px-3 pt-3 pb-10 lg:pt-6`}
      >
        <Link
          href={backHref}
          className="inline-flex min-h-11 items-center gap-1 self-start rounded-full border-2 border-border-deco bg-page pr-4 pl-2 font-bold text-primary transition-colors hover:bg-highlight"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
          {UI_TEXT.lesson.backToLearn}
        </Link>

        <div className="relative mt-5">
          <MegaMendung className="pointer-events-none absolute -top-9 -left-6 z-10 w-28 motion-safe:animate-cloud-drift sm:-left-10 sm:w-36" />
          <MegaMendung className="pointer-events-none absolute -top-6 -right-4 z-10 w-20 -scale-x-100 motion-safe:animate-cloud-drift-slow sm:-right-8 sm:w-28" />
          <Gunungan className="pointer-events-none absolute -bottom-4 -left-5 z-10 hidden w-14 -rotate-12 sm:block" />
          <Gunungan className="pointer-events-none absolute -right-5 -bottom-4 z-10 hidden w-14 rotate-12 sm:block" />

          <LessonPanel isOpenOnDesktop={false}>
            <PaperCorners />
            <div
              aria-hidden="true"
              className="ornament-kawung absolute inset-x-0 top-0 h-28 rounded-t-3xl opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)] lg:rounded-t-[2rem]"
            />

            <header className="relative flex flex-col items-center gap-2 pt-1 text-center">
              <div className="-mt-7 drop-shadow-md sm:-mt-9 lg:-mt-11">
                <span className="whitespace-nowrap sm:hidden">
                  <Ribbon>{text.eyebrow(LANGUAGE_NAMES[languageCode])}</Ribbon>
                </span>
                <span className="hidden whitespace-nowrap sm:inline">
                  <Ribbon size="large">
                    {text.eyebrow(LANGUAGE_NAMES[languageCode])}
                  </Ribbon>
                </span>
              </div>
              <h1
                ref={titleRef}
                tabIndex={-1}
                className="mt-2 text-4xl outline-none lg:text-5xl"
              >
                {title}
              </h1>
              <PaperOrnament />
            </header>

            <div className="relative flex items-end gap-3">
              <Nusa
                outfit={languageCode}
                mood="wave"
                className={`w-16 shrink-0 sm:w-24 ${GROUNDED_NUSA_CLASSES}`}
              />
              <div className="relative mb-4 flex-1 rounded-3xl border-2 border-border-deco bg-card p-4 shadow-card motion-safe:animate-speech-pop lg:mb-0 lg:p-5">
                <span
                  aria-hidden="true"
                  className="absolute bottom-5 -left-2 size-4 rotate-45 border-b-2 border-l-2 border-border-deco bg-card lg:hidden"
                />
                <Sparkles
                  aria-hidden="true"
                  className="absolute -top-3 -right-2 size-7 rotate-12 fill-gold text-accent-brown motion-safe:animate-pulse"
                />
                <p className="relative leading-relaxed sm:text-lg">
                  <span className="sr-only">{text.nusaSays} </span>
                  {explanation}
                </p>
              </div>
            </div>

            <section
              aria-labelledby="explanation-overview"
              className="flex flex-col items-center gap-2"
            >
              <h2
                id="explanation-overview"
                className="text-sm tracking-wide text-muted uppercase"
              >
                {text.overview}
              </h2>
              <ul className="flex flex-wrap justify-center gap-2">
                {overview.map(({ icon: Icon, label, tone }, index) => (
                  <li
                    key={label}
                    style={staggerStyle(index)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold motion-safe:animate-speech-pop ${TONE_CLASSES[tone].tint}`}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </section>

            {children}

            {note && (
              <aside className="relative mx-1 flex rotate-[-0.6deg] gap-3 overflow-hidden rounded-2xl border-2 border-gold bg-highlight/60 p-4 pt-5 shadow-card">
                <div
                  aria-hidden="true"
                  className="ornament-tumpal absolute inset-x-0 top-0 opacity-80"
                />
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold text-heading shadow-card"
                >
                  <Lightbulb className="size-5 motion-safe:animate-pulse" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="text-lg">{text.note}</h2>
                  <p>{note}</p>
                </div>
              </aside>
            )}

            <section
              aria-labelledby="explanation-tips"
              className="flex flex-col gap-3"
            >
              <ExplanationHeading
                id="explanation-tips"
                icon={Footprints}
                tone="terracotta"
              >
                {text.tipsTitle}
              </ExplanationHeading>
              <ol className="grid gap-2 sm:grid-cols-3">
                {tips.map((tip, index) => {
                  const tone =
                    TONE_CLASSES[TIP_TONES[index % TIP_TONES.length]];
                  return (
                    <li
                      key={tip}
                      className={`flex items-start gap-3 rounded-2xl p-3 sm:flex-col sm:gap-2 ${tone.tint}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-8 shrink-0 items-center justify-center rounded-full font-heading font-extrabold shadow-card ${tone.badge}`}
                      >
                        {index + 1}
                      </span>
                      <span className="pt-1 text-sm font-semibold text-heading sm:pt-0">
                        {tip}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>

            <Button onClick={onAction} className="mt-1 w-full text-lg">
              {actionLabel}
              <ArrowRight className="size-5" aria-hidden="true" />
            </Button>
          </LessonPanel>
        </div>
      </main>
    </div>
  );
}
