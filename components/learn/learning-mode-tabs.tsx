import { BookOpenText, PenLine, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { LanguageCode } from "@/lib/languages";
import {
  LEARNING_MODES,
  learningModeParams,
  type LearningMode,
} from "@/lib/learning-mode";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.aksara.modeTabs;

const MODE_ICONS: Record<LearningMode, LucideIcon> = {
  kosakata: BookOpenText,
  aksara: PenLine,
};

type LearningModeTabsProps = {
  activeMode: LearningMode;
  languageCode: LanguageCode;
  className?: string;
};

export function LearningModeTabs({
  activeMode,
  languageCode,
  className = "",
}: LearningModeTabsProps) {
  return (
    <nav aria-label={text.label} className={className}>
      <ul className="flex gap-1 rounded-full border-2 border-border-deco bg-page/90 p-1 shadow-card backdrop-blur-[2px]">
        {LEARNING_MODES.map((mode) => {
          const Icon = MODE_ICONS[mode];
          const params = new URLSearchParams({
            [LANGUAGE_PARAM]: languageCode,
            ...learningModeParams(mode),
          });
          return (
            <li key={mode}>
              <Link
                href={`/belajar?${params}`}
                aria-current={mode === activeMode ? "page" : undefined}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:bg-primary aria-[current=page]:text-page"
              >
                <Icon className="size-4" aria-hidden="true" />
                {text[mode]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
