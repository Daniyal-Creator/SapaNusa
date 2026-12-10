import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import { MobileNavMenu } from "./mobile-nav-menu";

const text = UI_TEXT.landing;

export const SECTION_IDS = {
  about: "tentang",
  map: "peta",
  features: "fitur",
  howItWorks: "cara-kerja",
} as const;

const NAV_ITEMS = Object.entries(SECTION_IDS).map(([key, id]) => ({
  id,
  label: text.nav[key as keyof typeof SECTION_IDS],
}));

export function LandingHeader() {
  return (
    <header className="relative z-30">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-5 py-4">
        <Logo href="/" className="flex shrink-0" />

        {/* Navigasi desktop */}
        <nav
          aria-label={text.navLabel}
          className="flex items-center gap-5 font-semibold max-md:hidden"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="text-muted transition-colors hover:text-heading"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/masuk"
            className={buttonClassName("secondary", "min-h-11 px-5 text-sm")}
          >
            {text.signIn}
          </Link>
        </nav>

        {/* Menu burger untuk mobile (< md) */}
        <MobileNavMenu items={NAV_ITEMS} />
      </div>
      <div className="ornament-tumpal opacity-70" />
    </header>
  );
}
