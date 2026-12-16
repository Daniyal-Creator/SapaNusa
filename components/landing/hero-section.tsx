import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { MegaMendung } from "@/components/ui/ornaments";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { ClickHereArrow, ScribbleUnderline } from "./hero-doodles";
import { HeroNusa } from "./hero-nusa";
import { HeroStickers } from "./hero-stickers";
import { SECTION_IDS } from "./landing-header";
import { KawungPatch, Melati } from "./nusantara-ornaments";

const text = UI_TEXT.landing.hero;

// Satu-satunya warna paling mencolok di hero, supaya urutan bacanya jelas: judul, lalu tombol ini.
const START_BUTTON_CLASSES = buttonClassName(
  "cta",
  "-rotate-1 font-heading text-xl hover:-translate-y-0.5 hover:rotate-0 focus-visible:outline-3 focus-visible:outline-offset-4",
);

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Latar: blob warna lembut dan pola kawung samar, supaya hero tidak polos krem. */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 -z-10 size-[26rem] rounded-full bg-gold/25 blur-2xl md:size-[34rem]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-28 -z-10 size-80 rounded-full bg-highlight/45 blur-2xl"
      />
      <KawungPatch className="absolute top-0 right-[8%] -z-10 hidden h-56 w-96 opacity-30 [mask-image:radial-gradient(closest-side,black,transparent)] md:block" />
      <MegaMendung className="absolute top-6 -left-10 -z-10 w-44 opacity-50" />
      <Melati className="absolute bottom-8 left-[44%] hidden w-9 opacity-55 md:block" />

      <div className="mx-auto flex min-h-[calc(100svh-5.25rem)] max-w-content flex-col items-center justify-center gap-10 px-5 pt-10 pb-14 md:flex-row md:gap-6">
        <div className="flex flex-col items-start gap-5 md:flex-[1.15]">
          <h1 className="origin-bottom-left -rotate-2 text-[2.45rem] leading-[1.05] text-heading sm:text-5xl md:text-6xl xl:text-7xl">
            {text.headingStart}{" "}
            {/* Koma ikut kata sorotan dan emoji ikut "yuk!", supaya tidak terpotong sendirian di HP. */}
            <span className="whitespace-nowrap">
              <span className="relative inline-block text-teal">
                {text.headingHighlight}
                <ScribbleUnderline className="absolute -bottom-3 -left-1 h-4 w-[106%] md:-bottom-4 md:h-5" />
              </span>
              ,
            </span>{" "}
            <span className="whitespace-nowrap">
              {text.headingEnd}{" "}
              <span aria-hidden="true" className="inline-block rotate-12">
                {text.headingEmoji}
              </span>
            </span>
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

        {/* Nusa keluar dari bingkainya: kepala dan gelembung sapaan melewati tepi atas bingkai. */}
        <div className="relative w-full max-w-sm md:max-w-md md:flex-1">
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-[34%] bottom-0 rounded-[3rem] border-[3px] border-dashed border-border-deco bg-surface md:inset-x-8"
          />
          <HeroStickers />
          <HeroNusa />
        </div>
      </div>
    </section>
  );
}
