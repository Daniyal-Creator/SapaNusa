import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import { DesktopNavLinks } from "./desktop-nav-links";
import { MobileNavMenu } from "./mobile-nav-menu";
import { StickyHeader } from "./sticky-header";

const text = UI_TEXT.landing;

export const SECTION_IDS = {
  about: "tentang",
  map: "peta",
  duel: "adu-kosakata",
  features: "fitur",
  howItWorks: "cara-kerja",
} as const;

const NAV_ITEMS = Object.entries(SECTION_IDS).map(([key, id]) => ({
  id,
  label: text.nav[key as keyof typeof SECTION_IDS],
}));

const SHRINK_TRANSITION = "duration-250 ease-standard";

type LandingHeaderProps = {
  hrefPrefix?: string;
};

// Di HP header selalu ramping; animasi menyusut hanya di tablet dan desktop (md ke atas).
export function LandingHeader({ hrefPrefix = "" }: LandingHeaderProps) {
  return (
    <StickyHeader>
      <div
        className={`mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-2 transition-[padding] md:py-4 md:group-data-[condensed=true]/header:py-2 ${SHRINK_TRANSITION}`}
      >
        <Logo
          href="/"
          className={`flex shrink-0 origin-left transition-transform md:group-data-[condensed=true]/header:scale-90 ${SHRINK_TRANSITION}`}
        />

        {/* Navigasi desktop */}
        <nav
          aria-label={text.navLabel}
          className="flex items-center gap-5 font-semibold max-md:hidden"
        >
          <DesktopNavLinks items={NAV_ITEMS} hrefPrefix={hrefPrefix} />
          <Link
            href="/masuk"
            className={buttonClassName("secondary", "min-h-11 px-5 text-sm")}
          >
            {text.signIn}
          </Link>
        </nav>

        {/* Menu burger untuk mobile (< md) */}
        <MobileNavMenu items={NAV_ITEMS} hrefPrefix={hrefPrefix} />
      </div>
      <div
        className={`ornament-tumpal opacity-70 transition-[height,opacity] md:group-data-[condensed=true]/header:h-0 md:group-data-[condensed=true]/header:opacity-0 ${SHRINK_TRANSITION}`}
      />
    </StickyHeader>
  );
}
