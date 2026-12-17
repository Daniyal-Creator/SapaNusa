import { PlayerMenu } from "@/components/player/player-menu";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";

type LeaderboardNameProps = {
  entry: LeaderboardEntry;
  friendship?: FriendshipState;
  className?: string;
};

/** Nama di Papan Peringkat; nama Akun lain membuka Menu Pemain, nama sendiri tidak. */
export function LeaderboardName({
  entry,
  friendship,
  className,
}: LeaderboardNameProps) {
  if (entry.isViewer) return entry.nickname;
  return (
    <PlayerMenu
      player={{ id: entry.userId, nickname: entry.nickname }}
      friendship={friendship}
      className={className}
    />
  );
}
