import { Dialog } from "@/components/ui/dialog";
import {
  STREAK_TIER_REQUIREMENTS,
  type StreakTier,
} from "@/lib/streak-milestones";
import { UI_TEXT } from "@/lib/ui-text";
import { StreakTierBadge } from "./streak-tier-badge";

const text = UI_TEXT.learn;

type StreakBadgesDialogProps = {
  open: boolean;
  onClose: () => void;
  days: number;
  currentTier: StreakTier;
};

/** Pratinjau semua lencana Hari Beruntun: yang sudah dimiliki, yang sedang dipakai, dan yang belum kebuka. */
export function StreakBadgesDialog({
  open,
  onClose,
  days,
  currentTier,
}: StreakBadgesDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={text.streakDialogTitle}>
      <p className="text-sm text-muted">
        {text.streakDialogIntro(days, text.streakTierNames[currentTier])}
      </p>
      <ol className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {STREAK_TIER_REQUIREMENTS.map((requiredDays, index) => {
          const tier = index as StreakTier;
          const isCurrent = tier === currentTier;
          const isLocked = tier > currentTier;
          return (
            <li
              key={requiredDays}
              aria-current={isCurrent ? "true" : undefined}
              className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-transparent bg-surface/70 px-2 pt-4 pb-2.5 text-center aria-[current=true]:border-gold aria-[current=true]:bg-highlight/60"
            >
              <span className={isLocked ? "opacity-40 grayscale" : ""}>
                <StreakTierBadge tier={tier} size="large" />
              </span>
              <span className="font-heading text-sm font-extrabold text-heading">
                {text.streakTierNames[tier]}
              </span>
              <span className="text-xs font-bold text-muted">
                {getTierStatusLabel({ isCurrent, isLocked, requiredDays })}
              </span>
              {isLocked && (
                <span className="text-[0.7rem] text-muted">
                  {text.streakTierRequirement(requiredDays)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </Dialog>
  );
}

function getTierStatusLabel({
  isCurrent,
  isLocked,
  requiredDays,
}: {
  isCurrent: boolean;
  isLocked: boolean;
  requiredDays: number;
}): string {
  if (isCurrent) return text.streakTierCurrent;
  if (isLocked) return text.streakTierLocked;
  return text.streakTierRequirement(requiredDays);
}
