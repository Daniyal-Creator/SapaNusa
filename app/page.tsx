import Link from "next/link";
import { AboutSection } from "@/components/landing/about-section";
import {
  FeaturesSection,
  HowItWorksSection,
} from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import {
  LandingHeader,
  SECTION_IDS,
} from "@/components/landing/landing-header";
import { LanguageExplorer } from "@/components/landing/language-explorer";
import { Nusa } from "@/components/nusa/nusa";
import { Ribbon } from "@/components/ui/ribbon";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>
        <HeroSection />

        <section
          id={SECTION_IDS.map}
          className="mx-auto flex min-h-svh max-w-[96rem] flex-col justify-center gap-5 px-4 py-10 sm:px-6"
        >
          <h2 className="text-center">
            <Ribbon size="large">{text.mapHeading}</Ribbon>
          </h2>
          <p className="mx-auto max-w-xl text-center leading-relaxed text-muted">
            {text.mapIntro}
          </p>
          <LanguageExplorer />
        </section>

        <AboutSection />

        <FeaturesSection />
        <HowItWorksSection />

        <section className="mx-auto mb-14 max-w-content px-5">
          <div className="flex flex-col items-center gap-6 rounded-[28px] border-[3px] border-border-deco bg-primary p-8 text-center text-page shadow-button md:flex-row md:text-left">
            <Nusa outfit="su" mood="happy" className="w-28" />
            <div className="flex flex-1 flex-col gap-2">
              <h2 className="text-3xl text-page md:text-4xl">
                {text.signupTitle}
              </h2>
              <p className="leading-relaxed text-surface">{text.signupBody}</p>
            </div>
            <Link
              href="/daftar"
              className="inline-flex min-h-13 items-center rounded-full bg-gold px-7 font-bold text-heading transition-colors hover:bg-gold-light"
            >
              {text.signupAction}
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-ribbon text-surface">
        <div className="ornament-tumpal -scale-y-100" />
        <div className="mx-auto flex max-w-content flex-wrap justify-between gap-4 px-5 py-7 text-sm">
          <span className="font-heading text-xl font-extrabold text-page">
            {UI_TEXT.appName}
          </span>
          <span>{text.footerCredit}</span>
        </div>
      </footer>
    </>
  );
}
