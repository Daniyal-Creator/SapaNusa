"use client";

import { ChevronRight, Compass } from "lucide-react";
import { requestDashboardGuideReplay } from "@/lib/dashboard-guide-storage";
import { UI_TEXT } from "@/lib/ui-text";

type ReplayGuideButtonProps = {
  variant: "sidebar" | "setting";
};

export function ReplayGuideButton({ variant }: ReplayGuideButtonProps) {
  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={requestDashboardGuideReplay}
        className="hidden min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border-deco bg-page px-2.5 text-xs font-extrabold text-primary transition-colors hover:border-primary hover:bg-highlight lg:flex"
      >
        <Compass className="size-4 shrink-0 text-primary" />
        {UI_TEXT.nav.replayGuide}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={requestDashboardGuideReplay}
      className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-surface"
    >
      <div className="min-w-0 flex-1">
        <b className="block text-sm">{UI_TEXT.profile.replayGuide}</b>
        <span className="text-xs text-muted">
          {UI_TEXT.profile.replayGuideHint}
        </span>
      </div>
      <ChevronRight className="size-5 shrink-0 text-primary" />
    </button>
  );
}
