import Link from "next/link";
import { DEMO_DUEL_PATH, PRIVACY_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { SECTION_IDS } from "./landing-header";

const text = UI_TEXT.landing;

const EXPLORE_LINKS = Object.entries(SECTION_IDS).map(([key, id]) => ({
  id,
  label: text.nav[key as keyof typeof SECTION_IDS],
}));

const START_LINKS = [
  { href: "/daftar", label: text.footer.signUp },
  { href: "/masuk", label: text.footer.signIn },
  { href: DEMO_DUEL_PATH, label: text.footer.demoDuel },
] as const;

export function LandingFooter() {
  return (
    <footer className="bg-ribbon text-surface">
      <div className="ornament-tumpal -scale-y-100" />
      <div className="mx-auto flex max-w-content flex-col gap-8 px-5 pt-10 pb-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Kolom 1: Brand & Misi */}
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 text-page"
            >
              <svg
                viewBox="0 0 34 40"
                aria-hidden="true"
                className="h-9 w-auto"
              >
                <path
                  d="M17 39C8 28 2 22 2 15a15 15 0 0 1 30 0c0 7-6 13-15 24Z"
                  strokeWidth="2"
                  className="fill-primary stroke-border-deco"
                />
                <circle cx="17" cy="15" r="6" className="fill-gold" />
              </svg>
              <span className="font-heading text-2xl font-extrabold">
                {UI_TEXT.appName}
              </span>
            </Link>
            <p className="text-sm font-semibold text-gold-light">
              {text.title}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-surface/85">
              {UI_TEXT.appDescription}
            </p>
          </div>

          {/* Kolom 2: Navigasi Section */}
          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-extrabold tracking-wider text-gold-light uppercase">
              {text.footer.exploreHeading}
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="text-surface/90 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom 3: Akses Cepat & Info Lomba */}
          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-sm font-extrabold tracking-wider text-gold-light uppercase">
              {text.footer.startHeading}
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              {START_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-surface/90 transition-colors hover:text-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-1 inline-flex w-fit rounded-full border border-gold/30 bg-primary/70 px-3 py-1 text-xs font-semibold text-gold-light">
              {text.footer.eventLabel}
            </p>
          </div>
        </div>

        {/* Baris Bawah */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gold/25 pt-5 text-xs text-surface/80">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>{text.footer.copyright}</span>
            <Link
              href={PRIVACY_PATH}
              className="font-semibold text-surface underline underline-offset-2 transition-colors hover:text-gold"
            >
              {text.footer.privacy}
            </Link>
          </span>
          <span>{text.footerCredit}</span>
        </div>
      </div>
    </footer>
  );
}
