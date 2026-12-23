"use client";

import { LogOut } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/(app)/profil/actions";
import { ReplayGuideButton } from "@/components/guide/replay-guide-button";
import { AppNav } from "@/components/shell/app-nav";
import { LearnerSummary } from "@/components/shell/learner-summary";
import { Logo } from "@/components/shell/logo";
import {
  MonumentCrown,
  MonumentPedestal,
} from "@/components/shell/monument-art";
import { MonumentBodyOrnament } from "@/components/shell/monument-body-ornament";
import type { Learner } from "@/lib/db/learning";
import type { LanguageCode } from "@/lib/languages";
import {
  getSidebarMonument,
  resolveSidebarLanguage,
  resolveSidebarMonument,
  type SidebarMonument,
} from "@/lib/monument-sidebar";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

type MonumentSidebarProps = {
  learner: Learner | null;
  fallbackLanguage: LanguageCode | null;
  notificationCount: number;
};

export function MonumentSidebar({
  learner,
  fallbackLanguage,
  notificationCount,
}: MonumentSidebarProps) {
  return (
    <Suspense
      fallback={
        <MonumentSidebarFrame
          learner={learner}
          activeLanguageCode={fallbackLanguage}
          notificationCount={notificationCount}
          monument={getSidebarMonument(fallbackLanguage)}
        />
      }
    >
      <MonumentSidebarWithParams
        learner={learner}
        fallbackLanguage={fallbackLanguage}
        notificationCount={notificationCount}
      />
    </Suspense>
  );
}

function MonumentSidebarWithParams({
  learner,
  fallbackLanguage,
  notificationCount,
}: MonumentSidebarProps) {
  const searchParams = useSearchParams();
  const languageParam = searchParams.get(LANGUAGE_PARAM);
  const targetCodes = learner
    ? learner.targetLanguages.map((language) => language.code)
    : [];
  const defaultLanguage = fallbackLanguage ?? targetCodes[0] ?? null;
  const activeLanguageCode = defaultLanguage
    ? resolveSidebarLanguage(languageParam, targetCodes, defaultLanguage)
    : null;
  const monument = resolveSidebarMonument(
    languageParam,
    targetCodes,
    fallbackLanguage,
  );

  return (
    <MonumentSidebarFrame
      learner={learner}
      activeLanguageCode={activeLanguageCode}
      notificationCount={notificationCount}
      monument={monument}
    />
  );
}

type MonumentSidebarFrameProps = {
  learner: Learner | null;
  activeLanguageCode: LanguageCode | null;
  notificationCount: number;
  monument: SidebarMonument;
};

function MonumentSidebarFrame({
  learner,
  activeLanguageCode,
  notificationCount,
  monument,
}: MonumentSidebarFrameProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-border-deco bg-page lg:pointer-events-none lg:inset-y-0 lg:right-auto lg:left-3 lg:flex lg:w-[188px] lg:items-end lg:border-t-0 lg:bg-transparent">
      <div className="relative w-full lg:pointer-events-auto lg:flex lg:h-[min(max(43rem,85dvh),calc(100dvh-2.25rem))] lg:flex-col lg:drop-shadow-[0_14px_24px_rgb(75_32_2/0.22)]">
        <div className="hidden shrink-0 lg:block">
          <MonumentCrown monument={monument} className="-mb-0.5 w-full" />
        </div>

        <div className="lg:relative lg:mx-[2px] lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:border-x-[2.2px] lg:border-heading lg:bg-card/98 lg:px-2.5 lg:py-3.5 lg:shadow-[inset_0_0_0_2.5px_var(--color-surface)] lg:backdrop-blur-xs">
          <MonumentBodyOrnament />

          <div className="lg:relative lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-3">
            <div className="hidden justify-center lg:flex">
              <Logo className="flex scale-85" />
            </div>

            <AppNav notificationCount={notificationCount} />

            <div className="hidden flex-col gap-2.5 lg:mt-auto lg:flex">
              {learner && (
                <LearnerSummary
                  learner={learner}
                  activeLanguageCode={activeLanguageCode ?? undefined}
                  compact
                  className="flex"
                />
              )}
              <ReplayGuideButton variant="sidebar" />
              <form
                action={signOut}
                className="border-t border-border-deco/50 pt-2"
              >
                <button
                  type="submit"
                  className="flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold text-danger transition-colors hover:bg-danger-tint"
                >
                  <LogOut className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{UI_TEXT.profile.signOut}</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="hidden shrink-0 lg:block">
          <MonumentPedestal monument={monument} className="-mt-0.5 w-full" />
        </div>
      </div>
    </div>
  );
}
