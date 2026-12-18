import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { ViewerStanding } from "@/lib/db/leaderboard";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.leaderboard;

type LeaderboardCardProps = {
  standing: ViewerStanding | null;
  outfit: NusaOutfit;
  photoUrl: string | null;
  name: string;
};

/** Ringkasan Peringkat di dashboard Belajar (saringan Semua) yang membuka Papan Peringkat. */
export function LeaderboardCard({
  standing,
  outfit,
  photoUrl,
  name,
}: LeaderboardCardProps) {
  return (
    <Link
      href={LEADERBOARD_PATH}
      className="card flex items-center gap-3 bg-card/95 p-4 transition-colors hover:bg-highlight lg:min-h-12 lg:gap-2.5 lg:rounded-full lg:border-2 lg:border-border-deco lg:bg-page/90 lg:py-1 lg:pr-3 lg:pl-1.5 lg:shadow-card lg:backdrop-blur-[2px]"
    >
      <div className="shrink-0 lg:scale-75">
        <ProfileAvatar
          outfit={outfit}
          photoUrl={photoUrl}
          name={name}
          size="small"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col lg:flex-initial lg:flex-row lg:items-center lg:gap-2">
        <span className="flex items-center gap-1.5 text-sm font-bold text-muted lg:text-xs">
          <Trophy className="size-4 text-gold" aria-hidden="true" />
          {text.cardTitle}
        </span>
        <span className="font-heading text-lg font-extrabold text-heading lg:text-sm">
          {standing
            ? text.cardSummary(standing.rank, standing.xp)
            : text.firstXpPrompt}
        </span>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-primary lg:size-4"
        aria-hidden="true"
      />
    </Link>
  );
}
