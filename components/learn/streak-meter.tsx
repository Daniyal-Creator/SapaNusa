"use client";

import { Flag } from "lucide-react";
import { useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { getStreakMilestoneProgress } from "@/lib/streak-milestones";
import { UI_TEXT } from "@/lib/ui-text";
import { StreakBadgesDialog } from "./streak-badges-dialog";
import { StreakTierBadge } from "./streak-tier-badge";

const text = UI_TEXT.learn;

const STREAK_FILL_CLASSES = "bg-linear-to-r from-gold-light to-page";

type StreakMeterProps = {
  days: number;
  /** Hanya medali dan jumlah harinya, untuk topbar layar sempit. */
  isCompact?: boolean;
  className?: string;
};

/** Hari Beruntun ringkas bernuansa api: medali yang naik tingkat di tiap tonggak, plus bar menuju tonggak berikutnya. Diklik untuk melihat semua lencana. */
export function StreakMeter({
  days,
  isCompact = false,
  className = "",
}: StreakMeterProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { tier, nextMilestone, isAllReached } =
    getStreakMilestoneProgress(days);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={isCompact ? UI_TEXT.streak(days) : undefined}
        data-guide-target="streak-meter"
        title={text.streakOpenBadges}
        onClick={() => setIsDialogOpen(true)}
        className={`flex cursor-pointer items-center rounded-full border-2 border-cta-dark bg-linear-to-r from-cta via-primary-active to-gold text-left text-page transition-[filter,translate] hover:brightness-110 active:translate-y-0.5 ${isCompact ? "min-h-10 gap-1 pr-3 pl-1" : "min-h-13 gap-2 py-1 pr-5 pl-1.5 shadow-[0_4px_0_var(--color-cta-dark)] motion-safe:animate-streak-glow"} ${className}`}
      >
        <span className="origin-bottom motion-safe:animate-streak-medal-wiggle">
          <StreakTierBadge tier={tier} size={isCompact ? "small" : "medium"} />
        </span>
        {isCompact ? (
          <span className="font-heading text-base leading-none font-extrabold drop-shadow-[0_1px_0_var(--color-cta-dark)]">
            {days}
          </span>
        ) : (
          <span className="flex w-44 flex-col gap-1.5">
            <span className="font-heading text-sm leading-none font-extrabold whitespace-nowrap drop-shadow-[0_1px_0_var(--color-cta-dark)]">
              {UI_TEXT.streak(days)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="flex-1">
                <ProgressBar
                  value={Math.min(days, nextMilestone)}
                  max={nextMilestone}
                  label={text.streakMeterLabel(days, nextMilestone)}
                  fillClassName={STREAK_FILL_CLASSES}
                  trackClassName="h-2 bg-cta-dark/45"
                />
              </span>
              <span className="flex items-center gap-0.5 text-[0.7rem] leading-none font-extrabold text-gold-light">
                <Flag aria-hidden="true" className="size-3" />
                {isAllReached
                  ? text.streakAllReached
                  : text.streakTarget(nextMilestone)}
              </span>
            </span>
          </span>
        )}
      </button>
      <StreakBadgesDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        days={days}
        currentTier={tier}
      />
    </>
  );
}
