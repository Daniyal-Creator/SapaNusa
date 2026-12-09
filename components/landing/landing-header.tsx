import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

export const SECTION_IDS = {
  map: "peta",
  about: "tentang",
  features: "fitur",
  howItWorks: "cara-kerja",
} as const;

export function LandingHeader() {
  return (
    <header>
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Logo href="/" className="flex" />
        <nav
          aria-label={text.navLabel}
          className="flex flex-wrap items-center gap-3 font-semibold sm:gap-5"
        >
          {Object.entries(SECTION_IDS).map(([key, id]) => (
            <a
              key={id}
              href={`#${id}`}
              className={`text-sm text-muted transition-colors hover:text-heading sm:text-base ${
                key === "map" ? "inline" : "hidden md:inline"
              }`}
            >
              {text.nav[key as keyof typeof SECTION_IDS]}
            </a>
          ))}
          <Link
            href="/masuk"
            className={buttonClassName("secondary", "min-h-11 px-5 text-sm")}
          >
            {text.signIn}
          </Link>
        </nav>
      </div>
      <div className="ornament-tumpal opacity-70" />
    </header>
  );
}
