"use client";

import { ChevronDown, LoaderCircle, Plus } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { AddLanguageButton } from "@/components/profile/add-language-dialog";
import { usePendingNavigation } from "@/hooks/use-pending-navigation";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { REGIONAL_CULTURES } from "@/lib/regional-culture";
import { buildLanguageHref, canAddTargetLanguage } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { RegionalEmblem } from "./regional-emblem";
import { SwitchLoading } from "./switch-loading";

type LanguageMenuProps = {
  languageCodes: LanguageCode[];
  activeCode: LanguageCode;
  /** Halaman yang dibuka saat memilih bahasa, misalnya Belajar atau Main. */
  basePath?: string;
  label?: string;
  /** Parameter URL lain yang ikut dibawa saat berganti bahasa, misalnya mode belajar. */
  extraParams?: Record<string, string>;
  /** Ukuran ringkas untuk topbar layar sempit. */
  isCompact?: boolean;
  className?: string;
};

/** Menu tarik-turun untuk berganti Bahasa Target, dipakai di topbar Belajar dan header Main. */
export function LanguageMenu({
  languageCodes,
  activeCode,
  basePath = "/belajar",
  label = UI_TEXT.learn.languageSwitcher,
  extraParams = {},
  isCompact = false,
  className = "",
}: LanguageMenuProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const { pendingTarget: loadingCode, navigateTo } =
    usePendingNavigation<LanguageCode>();
  const ToggleIcon = loadingCode ? LoaderCircle : ChevronDown;

  function switchLanguage(code: LanguageCode) {
    menuRef.current?.removeAttribute("open");
    if (code === activeCode || loadingCode) return;
    navigateTo(code, buildLanguageHref(basePath, code, extraParams));
  }

  return (
    <nav
      aria-label={label}
      aria-busy={loadingCode !== null}
      data-guide-target="language-switcher"
      className={className}
    >
      {/* Kunci per bahasa menutup menu setelah memilih, karena halaman yang sama tidak dipasang ulang. */}
      <details ref={menuRef} key={activeCode} className="group relative">
        <summary
          className={`flex cursor-pointer list-none items-center rounded-full border-2 border-ribbon bg-primary font-heading font-extrabold text-page transition-colors hover:bg-primary-active [&::-webkit-details-marker]:hidden ${isCompact ? "min-h-10 gap-1 pr-2 pl-3 text-sm" : "min-h-12 gap-2 px-5 text-lg shadow-card"}`}
        >
          {LANGUAGE_NAMES[activeCode]}
          <ToggleIcon
            aria-hidden="true"
            className={`${isCompact ? "size-4" : "size-5"} ${loadingCode ? "animate-spin text-gold" : "transition-transform duration-200 group-open:rotate-180"}`}
          />
        </summary>
        <ul className="card absolute right-0 z-30 mt-2 flex min-w-44 flex-col gap-1 p-1.5">
          {languageCodes.map((code) => (
            <li key={code}>
              <Link
                href={buildLanguageHref(basePath, code, extraParams)}
                onNavigate={(event) => {
                  event.preventDefault();
                  switchLanguage(code);
                }}
                aria-current={code === activeCode ? "page" : undefined}
                className="flex items-center gap-2.5 rounded-2xl px-2.5 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:bg-surface"
              >
                <span aria-hidden="true" className="contents">
                  <RegionalEmblem
                    emblem={REGIONAL_CULTURES[code].emblem}
                    className="size-8 shrink-0"
                  />
                </span>
                {LANGUAGE_NAMES[code]}
              </Link>
            </li>
          ))}
          {canAddTargetLanguage(languageCodes) && (
            <li>
              <AddLanguageButton
                ownedCodes={languageCodes}
                afterAddPath={basePath}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border-t border-dashed border-border-deco px-2.5 py-2 text-sm font-bold text-primary transition-colors hover:bg-highlight"
              >
                <Plus aria-hidden="true" className="size-5 shrink-0" />
                {UI_TEXT.learn.addLanguage}
              </AddLanguageButton>
            </li>
          )}
        </ul>
      </details>
      {loadingCode && <LanguageLoading code={loadingCode} />}
    </nav>
  );
}

function LanguageLoading({ code }: { code: LanguageCode }) {
  return (
    <SwitchLoading
      medal={
        <RegionalEmblem
          emblem={REGIONAL_CULTURES[code].emblem}
          className="size-12"
        />
      }
      message={UI_TEXT.learn.switchLoading.languageBody(LANGUAGE_NAMES[code])}
    />
  );
}
