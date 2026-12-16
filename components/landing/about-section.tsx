import { Globe2, MessageCircleHeart, ShieldCheck } from "lucide-react";
import { OutfitStill } from "@/components/nusa/outfit-still";
import { MegaMendung } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { LANDING_SECTION_OUTFITS } from "@/lib/landing-outfits";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";
import {
  KawungPatch,
  Keris,
  Melati,
  SoftGunungan,
} from "./nusantara-ornaments";

const text = UI_TEXT.landing.about;

const NUSA_SIZES = "(min-width: 1024px) 240px, (min-width: 640px) 208px, 144px";

const PILLAR_ICONS = [
  <MessageCircleHeart key="politeness" className="size-5 text-primary" />,
  <ShieldCheck key="safe-practice" className="size-5 text-primary" />,
  <Globe2 key="archipelago" className="size-5 text-primary" />,
];

export function AboutSection() {
  return (
    <section
      id={SECTION_IDS.about}
      className="relative flex min-h-svh items-center overflow-hidden bg-surface"
    >
      {/* Ornamen latar Nusantara */}
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute top-12 -left-14 w-56 opacity-40"
      />
      <MegaMendung
        aria-hidden="true"
        className="pointer-events-none absolute -right-14 bottom-10 w-56 -scale-x-100 opacity-40"
      />
      <KawungPatch className="pointer-events-none absolute top-4 right-4 hidden h-48 w-80 opacity-25 [mask-image:radial-gradient(closest-side,black,transparent)] md:block" />
      <Melati className="pointer-events-none absolute bottom-12 left-[46%] hidden w-10 opacity-50 lg:block" />

      <div className="relative z-10 mx-auto flex w-full max-w-content flex-col justify-center gap-8 px-5 py-12 md:py-16">
        <div className="flex items-center justify-center gap-3 sm:gap-6">
          <Keris className="hidden h-24 -rotate-90 opacity-45 sm:mx-10 sm:block" />
          <h2 className="relative text-center">
            <Ribbon size="large">{text.heading}</Ribbon>
          </h2>
          <Keris className="hidden h-24 -scale-x-100 rotate-90 opacity-45 sm:mx-10 sm:block" />
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* Kiri: Penjelasan tanpa card */}
          <div className="flex flex-col gap-4">
            <h3 className="text-3xl leading-tight text-heading md:text-4xl">
              {text.title}
            </h3>
            <p className="text-base leading-relaxed text-heading/90 md:text-lg">
              {text.lead}
            </p>
            <p className="leading-relaxed text-muted">{text.body}</p>

            <dl className="mt-2 flex flex-wrap gap-8 border-t border-border-deco/60 pt-5">
              {text.highlights.map((item) => (
                <div key={item.label}>
                  <dt className="font-heading text-3xl font-extrabold text-primary">
                    {item.value}
                  </dt>
                  <dd className="text-sm font-semibold text-muted">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Kanan: Maskot Nusa langsung tanpa card */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative flex items-end justify-center gap-6">
              <SoftGunungan className="absolute bottom-6 left-1/2 w-56 -translate-x-1/2 opacity-30 sm:w-80" />
              <OutfitStill
                outfit={LANDING_SECTION_OUTFITS.aboutLeft}
                sizes={NUSA_SIZES}
                className="relative w-36 motion-safe:animate-nusa-float sm:w-52 lg:w-60"
              />
              <OutfitStill
                outfit={LANDING_SECTION_OUTFITS.aboutRight}
                sizes={NUSA_SIZES}
                className="relative w-36 sm:w-52 lg:w-60"
              />
            </div>
            <p className="max-w-sm text-center text-sm leading-relaxed text-muted">
              {text.nusaCaptionBody}
            </p>
          </div>
        </div>

        {/* 3 Pilar Utama SapaNusa */}
        <div className="grid gap-4 border-t border-border-deco/60 pt-6 md:grid-cols-3">
          {text.pillars.map((pillar, index) => (
            <article
              key={pillar.title}
              className="flex items-start gap-3.5 rounded-2xl border border-border-deco/70 bg-card p-4 shadow-card"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border-deco bg-page">
                {PILLAR_ICONS[index]}
              </span>
              <div>
                <h4 className="font-heading text-base font-extrabold text-heading">
                  {pillar.title}
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {pillar.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
