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
      className="card flex items-center gap-3 bg-card/95 p-4 transition-colors hover:bg-highlight"
    >
      <ProfileAvatar
        outfit={outfit}
        photoUrl={photoUrl}
        name={name}
        size="small"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1.5 text-sm font-bold text-muted">
          <Trophy className="size-4 text-gold" aria-hidden="true" />
          {text.cardTitle}
        </span>
        <span className="font-heading text-lg font-extrabold text-heading">
          {standing
            ? text.cardSummary(standing.rank, standing.xp)
            : text.firstXpPrompt}
        </span>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-primary"
        aria-hidden="true"
      />
    </Link>
  );
}
