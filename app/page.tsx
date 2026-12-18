import { AboutSection } from "@/components/landing/about-section";
import { DuelShowcaseSection } from "@/components/landing/duel-showcase-section";
import {
  FeaturesSection,
  HowItWorksSection,
} from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import {
  LandingHeader,
  SECTION_IDS,
} from "@/components/landing/landing-header";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LanguageExplorer } from "@/components/landing/language-explorer";
import { OutfitCollectionSection } from "@/components/landing/outfit-collection-section";
import { PatternDivider } from "@/components/landing/pattern-divider";
import { Ribbon } from "@/components/ui/ribbon";
import { SCROLL_NUSA_HIDE_ZONE } from "@/lib/scroll-nusa-placement";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

export default function LandingPage() {
  return (
    <>
      <LandingHeader />
      <main>
        <HeroSection />

        <AboutSection />
        <PatternDivider />

        <section
          id={SECTION_IDS.map}
          {...SCROLL_NUSA_HIDE_ZONE}
          className="mx-auto flex max-w-[96rem] flex-col justify-center gap-5 px-4 py-14 sm:px-6 md:py-20 lg:min-h-[calc(100svh-var(--sticky-header-offset))] lg:py-10"
        >
          <h2 className="text-center">
            <Ribbon size="large">{text.mapHeading}</Ribbon>
          </h2>
          <p className="mx-auto max-w-xl text-center leading-relaxed text-muted">
            {text.mapIntro}
          </p>
          <LanguageExplorer />
        </section>

        <OutfitCollectionSection />

        <DuelShowcaseSection />

        <PatternDivider />
        <FeaturesSection />
        <HowItWorksSection />
      </main>

      <LandingFooter />
    </>
  );
}
