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
  className?: string;
};

/** Hari Beruntun ringkas bernuansa api: medali yang naik tingkat di tiap tonggak, plus bar menuju tonggak berikutnya. Diklik untuk melihat semua lencana. */
export function StreakMeter({ days, className = "" }: StreakMeterProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { tier, nextMilestone, isAllReached } =
    getStreakMilestoneProgress(days);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        data-guide-target="streak-meter"
        title={text.streakOpenBadges}
        onClick={() => setIsDialogOpen(true)}
        className={`flex min-h-13 cursor-pointer items-center gap-2 rounded-full border-2 border-cta-dark bg-linear-to-r from-cta via-primary-active to-gold py-1 pr-5 pl-1.5 text-left text-page shadow-[0_4px_0_var(--color-cta-dark)] transition-[filter,translate] hover:brightness-110 active:translate-y-0.5 motion-safe:animate-streak-glow ${className}`}
      >
        <span className="origin-bottom motion-safe:animate-streak-medal-wiggle">
          <StreakTierBadge tier={tier} size="medium" />
        </span>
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
