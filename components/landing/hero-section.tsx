import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { MegaMendung } from "@/components/ui/ornaments";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { ClickHereArrow, ScribbleUnderline } from "./hero-doodles";
import { HeroExplorer } from "./hero-explorer";
import { HeroHills } from "./hero-hills";
import { SECTION_IDS } from "./landing-header";
import { Melati } from "./nusantara-ornaments";

const text = UI_TEXT.landing.hero;

// Satu-satunya warna paling mencolok di hero, supaya urutan bacanya jelas: judul, lalu tombol ini.
const START_BUTTON_CLASSES = buttonClassName(
  "cta",
  "-rotate-1 font-heading text-xl hover:-translate-y-0.5 hover:rotate-0 focus-visible:outline-3 focus-visible:outline-offset-4",
);

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Latar di belakang teks sengaja krem polos supaya judul mudah dibaca. */}
      <MegaMendung className="absolute top-6 -left-10 -z-10 w-44 opacity-50" />
      <HeroHills className="absolute inset-x-0 bottom-0 -z-10 h-16 w-full md:h-24" />
      <Melati className="absolute bottom-3 left-[44%] hidden w-8 opacity-60 md:block" />

      <div className="mx-auto flex min-h-[calc(100svh-var(--sticky-header-offset))] max-w-content flex-col items-center justify-center gap-8 px-5 pt-8 pb-20 md:pb-28 lg:flex-row lg:gap-8">
        <div className="flex w-full max-w-xl flex-col items-start gap-5 lg:max-w-none lg:flex-[0.9]">
          <h1 className="origin-bottom-left -rotate-2 text-[2.45rem] leading-[1.05] text-heading sm:text-5xl md:text-[3.25rem] lg:text-6xl xl:text-[4rem]">
            {text.headingStart}{" "}
            {/* Koma ikut kata sorotan, supaya tidak terpotong sendirian di HP. */}
            <span className="whitespace-nowrap">
              <span className="relative inline-block text-teal">
                {text.headingHighlight}
                <ScribbleUnderline className="absolute -bottom-3 -left-1 h-4 w-[106%] md:-bottom-4 md:h-5" />
              </span>
              ,
            </span>{" "}
            {text.headingEnd}
          </h1>

          <p className="max-w-md text-lg leading-relaxed text-muted">
            {text.intro}
          </p>

          <div className="flex flex-col items-start gap-4">
            <div className="flex items-center gap-2">
              <Link href={SIGN_UP_PATH} className={START_BUTTON_CLASSES}>
                {text.startNow}
                <ArrowRight aria-hidden="true" className="size-6" />
              </Link>
              <span
                aria-hidden="true"
                className="hidden -rotate-6 items-end gap-0.5 font-heading text-lg font-bold text-muted sm:flex"
              >
                <ClickHereArrow className="mb-3 w-12" />
                {text.clickHere}
              </span>
            </div>
            <a
              href={`#${SECTION_IDS.map}`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted underline decoration-border-deco decoration-dashed decoration-2 underline-offset-4 hover:text-heading"
            >
              {text.exploreMap}
              <ArrowDown aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>

        <HeroExplorer />
      </div>
    </section>
  );
}
