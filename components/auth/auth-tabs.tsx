import Link from "next/link";
import { withPreferredLanguage } from "@/lib/language-query";
import { UI_TEXT } from "@/lib/ui-text";
import type { AuthMode } from "./auth-form";

const text = UI_TEXT.auth;

const TABS: { mode: AuthMode; href: string; label: string }[] = [
  { mode: "sign-in", href: "/masuk", label: text.signInTab },
  { mode: "sign-up", href: "/daftar", label: text.signUpTab },
];

// Tab berupa tautan agar Masuk dan Daftar punya alamat sendiri.
type AuthTabsProps = {
  mode: AuthMode;
  preferredLanguageCode?: string;
};

export function AuthTabs({ mode, preferredLanguageCode }: AuthTabsProps) {
  return (
    <nav
      aria-label={text.tabsLabel}
      className="flex rounded-full bg-surface-strong p-1"
    >
      {TABS.map((tab) => (
        <Link
          key={tab.mode}
          href={withPreferredLanguage(tab.href, preferredLanguageCode)}
          replace
          aria-current={tab.mode === mode ? "page" : undefined}
          className="flex min-h-11 flex-1 items-center justify-center rounded-full font-bold text-primary transition-colors aria-[current=page]:bg-primary aria-[current=page]:text-page"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
