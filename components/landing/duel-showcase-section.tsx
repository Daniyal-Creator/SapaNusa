import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { MegaMendung } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { DEMO_DUEL_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { DuelTeaserVideo } from "./duel-teaser-video";
import { SECTION_IDS } from "./landing-header";
import { Keris, Melati, SoftGunungan } from "./nusantara-ornaments";

const text = UI_TEXT.landing.duelShowcase;

const FLOATING_WORD_POSITIONS = [
  "top-14 left-12 -rotate-3",
  "top-20 right-14 rotate-3",
  "bottom-14 left-16 rotate-2",
  "bottom-12 right-12 -rotate-2",
] as const;

export function DuelShowcaseSection() {
  return (
    <section
      id={SECTION_IDS.duel}
      className="relative flex min-h-svh items-center overflow-hidden"
    >
      {/* Ornamen Nusantara di tepi & sudut agar ruang kosong terasa hidup */}
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -left-14 w-56 opacity-40"
      />
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute right-0 -bottom-4 w-56 -scale-x-100 opacity-40 max-sm:hidden"
      />
      <Keris className="pointer-events-none absolute top-1/2 -left-2 hidden w-12 -translate-y-1/2 -rotate-12 opacity-65 xl:left-6 xl:block" />
      <Keris className="pointer-events-none absolute top-1/2 -right-2 hidden w-12 -translate-y-1/2 rotate-12 opacity-65 xl:right-6 xl:block" />
      <SoftGunungan className="pointer-events-none absolute bottom-6 left-6 hidden w-24 opacity-45 lg:block" />
      <Melati className="pointer-events-none absolute top-24 left-1/3 hidden w-9 opacity-60 lg:block" />
      <Melati className="pointer-events-none absolute right-1/3 bottom-16 hidden w-10 opacity-60 lg:block" />

      {/* Chip kosakata daerah mengambang di sudut layar lebar */}
      {text.decorativeWords.map((item, index) => (
        <div
          key={item.word}
          aria-hidden="true"
          className={`pointer-events-none absolute hidden items-center gap-1.5 rounded-full border border-border-deco/80 bg-surface/85 px-3.5 py-1.5 text-xs font-bold text-heading/85 shadow-sm lg:inline-flex ${FLOATING_WORD_POSITIONS[index]}`}
        >
          <span>“{item.word}”</span>
          <span className="rounded-full bg-highlight px-2 py-0.5 text-[10px] text-primary">
            {item.region}
          </span>
        </div>
      ))}

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col gap-8 px-5 py-14 md:py-20">
        <h2 className="text-center">
          <Ribbon size="large">{text.heading}</Ribbon>
        </h2>

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-12">
          <div className="flex flex-col gap-4">
            <h3 className="text-3xl leading-tight text-heading md:text-4xl">
              {text.title}
            </h3>
            <p className="leading-relaxed text-muted md:text-lg">{text.body}</p>
            <ul className="flex flex-col gap-2.5">
              {text.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 font-semibold"
                >
                  <Check
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 rounded-full bg-success p-0.5 text-page"
                  />
                  {point}
                </li>
              ))}
            </ul>
            <Link
              href={DEMO_DUEL_PATH}
              className={buttonClassName(
                "primary",
                "mt-2 self-start max-sm:w-full",
              )}
            >
              {text.cta}
              <ArrowRight aria-hidden className="size-5" />
            </Link>
          </div>

          <DuelTeaserVideo />
        </div>
      </div>
    </section>
  );
}
