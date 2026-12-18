import { ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { AddLanguageButton } from "@/components/profile/add-language-dialog";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { REGIONAL_CULTURES } from "@/lib/regional-culture";
import { buildLanguageHref, canAddTargetLanguage } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { RegionalEmblem } from "./regional-emblem";

type LanguageMenuProps = {
  languageCodes: LanguageCode[];
  activeCode: LanguageCode;
  /** Parameter URL lain yang ikut dibawa saat berganti bahasa, misalnya mode belajar. */
  extraParams?: Record<string, string>;
  className?: string;
};

/** Menu tarik-turun untuk berganti Bahasa Target, dipakai di banner Belajar layar lebar. */
export function LanguageMenu({
  languageCodes,
  activeCode,
  extraParams = {},
  className = "",
}: LanguageMenuProps) {
  return (
    <nav
      aria-label={UI_TEXT.learn.languageSwitcher}
      data-guide-target="language-switcher"
      className={className}
    >
      <details className="group relative">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-full border-2 border-ribbon bg-primary px-5 font-heading text-lg font-extrabold text-page shadow-card transition-colors hover:bg-primary-active [&::-webkit-details-marker]:hidden">
          {LANGUAGE_NAMES[activeCode]}
          <ChevronDown
            aria-hidden="true"
            className="size-5 transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <ul className="card absolute right-0 z-30 mt-2 flex min-w-44 flex-col gap-1 p-1.5">
          {languageCodes.map((code) => (
            <li key={code}>
              <Link
                href={buildLanguageHref("/belajar", code, extraParams)}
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
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border-t border-dashed border-border-deco px-2.5 py-2 text-sm font-bold text-primary transition-colors hover:bg-highlight"
              >
                <Plus aria-hidden="true" className="size-5 shrink-0" />
                {UI_TEXT.learn.addLanguage}
              </AddLanguageButton>
            </li>
          )}
        </ul>
      </details>
    </nav>
  );
}
