import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import { MegaMendung } from "@/components/ui/ornaments";
import { Ribbon } from "@/components/ui/ribbon";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";
import {
  Keris,
  KawungPatch,
  Melati,
  SoftGunungan,
} from "./nusantara-ornaments";

const text = UI_TEXT.landing;

export function HeroSection() {
  return (
    <section className="relative mx-auto flex min-h-[calc(100svh-5.25rem)] max-w-content flex-col items-center justify-center gap-8 px-5 py-12 md:flex-row">
      <MegaMendung className="absolute top-4 -left-8 w-48 opacity-60" />
      <MegaMendung className="absolute top-10 right-0 hidden w-36 -scale-x-100 opacity-35 lg:block" />
      <KawungPatch className="absolute bottom-0 left-0 hidden h-44 w-80 opacity-25 [mask-image:radial-gradient(closest-side,black,transparent)] md:block" />
      <Keris className="absolute top-[16%] left-[46%] hidden h-36 rotate-[28deg] opacity-45 md:block" />
      <SoftGunungan className="absolute bottom-12 left-[45%] hidden w-24 opacity-40 md:block" />
      <Melati className="absolute bottom-6 left-[6%] w-8 opacity-55" />
      <Melati className="absolute right-[4%] bottom-[18%] hidden w-10 opacity-45 sm:block" />
      <div className="relative flex flex-col items-start gap-5 md:flex-1">
        <Ribbon>{text.tagline}</Ribbon>
        <h1 className="text-4xl leading-none md:text-5xl xl:text-6xl">
          {text.title}
        </h1>
        <p className="max-w-lg text-lg leading-relaxed text-muted">
          {text.intro}
        </p>
        <div className="flex flex-wrap gap-3.5">
          <Link href="/daftar" className={buttonClassName()}>
            {text.startLearning}
          </Link>
          <a
            href={`#${SECTION_IDS.map}`}
            className={buttonClassName("secondary")}
          >
            {text.exploreMap}
          </a>
        </div>
      </div>
      <div className="flex flex-col items-center gap-4 md:flex-1">
        <p className="card max-w-56 px-4 py-3 font-semibold">
          {text.nusaGreeting}
        </p>
        <div className="rounded-full border-2 border-dashed border-border-deco bg-surface p-6">
          <Nusa
            outfit="jv"
            mood="wave"
            className="w-64 motion-safe:animate-nusa-float md:w-80"
          />
        </div>
      </div>
    </section>
  );
}
