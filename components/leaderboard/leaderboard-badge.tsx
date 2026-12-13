import { BadgeEmblem } from "@/components/share/badge-emblem";
import { BADGE_TIERS, getBadgeTier } from "@/lib/achievement/badges";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

type LeaderboardBadgeProps = {
  topLanguageXp: number;
};

/** Lencana di tempat bendera pada papan klasemen; Akun tanpa Lencana mendapat emblem pertama yang dipudarkan.
 * Di layar sempit namanya hanya untuk pembaca layar agar baris tetap muat 360 px. */
export function LeaderboardBadge({ topLanguageXp }: LeaderboardBadgeProps) {
  const tier = getBadgeTier(topLanguageXp);

  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <BadgeEmblem
        tierId={tier?.id ?? BADGE_TIERS[0].id}
        className={`size-7 shrink-0 ${tier ? "" : "opacity-40 grayscale"}`}
      />
      <span
        className={`sr-only text-xs font-bold sm:not-sr-only sm:truncate ${tier ? "text-primary" : "text-muted"}`}
      >
        {tier ? text.badgeNames[tier.id] : UI_TEXT.leaderboard.noBadge}
      </span>
    </span>
  );
}
