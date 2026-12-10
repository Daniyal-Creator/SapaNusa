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
import { Ribbon } from "@/components/ui/ribbon";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>
        <HeroSection />

        <AboutSection />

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

        <FeaturesSection />
        <HowItWorksSection />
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
