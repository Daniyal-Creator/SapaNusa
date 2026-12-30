"use client";

import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { usePendingNavigation } from "@/hooks/use-pending-navigation";
import type { LanguageCode } from "@/lib/languages";
import {
  LEARNING_MODES,
  learningModeParams,
  type LearningMode,
} from "@/lib/learning-mode";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { LEARNING_MODE_ICONS } from "./learning-mode-icons";
import { SwitchLoading } from "./switch-loading";

const text = UI_TEXT.aksara.modeTabs;

type LearningModeTabsProps = {
  activeMode: LearningMode;
  languageCode: LanguageCode;
  className?: string;
};

function buildModeHref(mode: LearningMode, languageCode: LanguageCode) {
  const params = new URLSearchParams({
    [LANGUAGE_PARAM]: languageCode,
    ...learningModeParams(mode),
  });
  return `/belajar?${params}`;
}

export function LearningModeTabs({
  activeMode,
  languageCode,
  className = "",
}: LearningModeTabsProps) {
  const { pendingTarget: loadingMode, navigateTo } =
    usePendingNavigation<LearningMode>();

  function switchMode(mode: LearningMode) {
    if (mode === activeMode || loadingMode) return;
    navigateTo(mode, buildModeHref(mode, languageCode));
  }

  return (
    <nav
      aria-label={text.label}
      aria-busy={loadingMode !== null}
      className={className}
    >
      <ul className="flex gap-1 rounded-full border-2 border-border-deco bg-page/90 p-1 shadow-card backdrop-blur-[2px]">
        {LEARNING_MODES.map((mode) => {
          const isLoading = mode === loadingMode;
          const Icon = isLoading ? LoaderCircle : LEARNING_MODE_ICONS[mode];
          return (
            <li key={mode}>
              <Link
                href={buildModeHref(mode, languageCode)}
                onNavigate={(event) => {
                  event.preventDefault();
                  switchMode(mode);
                }}
                aria-current={mode === activeMode ? "page" : undefined}
                data-loading={isLoading || undefined}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:bg-primary aria-[current=page]:text-page data-loading:animate-mode-tab-pulse data-loading:bg-gold data-loading:text-ribbon"
              >
                <Icon
                  className={`size-4 ${isLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {text[mode]}
              </Link>
            </li>
          );
        })}
      </ul>
      {loadingMode && <ModeLoading mode={loadingMode} />}
    </nav>
  );
}

function ModeLoading({ mode }: { mode: LearningMode }) {
  const Icon = LEARNING_MODE_ICONS[mode];
  return (
    <SwitchLoading
      medal={<Icon className="size-6" />}
      message={UI_TEXT.learn.switchLoading.modeBody(text[mode])}
    />
  );
}
