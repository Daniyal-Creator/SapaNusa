import Link from "next/link";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

type LanguageSwitcherProps = {
  languageCodes: LanguageCode[];
  activeCode: LanguageCode;
  basePath?: string;
  label?: string;
  /** Parameter URL lain yang ikut dibawa saat berganti bahasa, misalnya mode belajar. */
  extraParams?: Record<string, string>;
};

export function LanguageSwitcher({
  languageCodes,
  activeCode,
  basePath = "/belajar",
  label = UI_TEXT.learn.languageSwitcher,
  extraParams = {},
}: LanguageSwitcherProps) {
  return (
    <nav aria-label={label} data-guide-target="language-switcher">
      <ul className="flex gap-1.5">
        {languageCodes.map((code) => (
          <li key={code}>
            <Link
              href={`${basePath}?${new URLSearchParams({ [LANGUAGE_PARAM]: code, ...extraParams })}`}
              aria-current={code === activeCode ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border-[1.5px] border-border-deco bg-page px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-page"
            >
              {LANGUAGE_NAMES[code]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
