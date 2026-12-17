import { PlayerMenu } from "@/components/player/player-menu";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardBadge } from "./leaderboard-badge";
import { ViewerPill } from "./viewer-pill";
import { XpTag } from "./xp-tag";

const text = UI_TEXT.leaderboard;

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
  friendships: Record<string, FriendshipState>;
};

/** Satu baris daftar: nomor Peringkat, foto, nama dan daerah, Lencana, lalu XP di kanan seperti papan klasemen. */
export function LeaderboardRow({ entry, friendships }: LeaderboardRowProps) {
  return (
    <div
      className={`flex items-center gap-2.5 py-2 pr-2 pl-0 sm:gap-3 ${entry.isViewer ? "bg-highlight" : "bg-card odd:bg-surface/60"}`}
    >
      <span className="flex w-10 shrink-0 self-stretch items-center justify-center bg-primary font-heading text-lg font-extrabold text-page">
        <span className="sr-only">{text.rank(entry.rank)}</span>
        <span aria-hidden="true">{entry.rank}</span>
      </span>
      <ProfileAvatar
        outfit={entry.nusaOutfit}
        photoUrl={entry.photoUrl}
        name={entry.nickname}
        size="small"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="min-w-0 truncate font-heading font-extrabold text-heading sm:flex-1">
          {entry.isViewer ? (
            <>
              {entry.nickname}
              <ViewerPill className="ml-1.5" />
            </>
          ) : (
            <PlayerMenu
              player={{ id: entry.userId, nickname: entry.nickname }}
              friendship={friendships[entry.userId]}
            />
          )}
        </div>
        <p className="min-w-0 truncate text-xs text-muted sm:w-36">
          {entry.region}
        </p>
      </div>
      <div className="shrink-0 sm:w-40">
        <LeaderboardBadge topLanguageXp={entry.topLanguageXp} />
      </div>
      <XpTag xp={entry.xp} />
    </div>
  );
}
