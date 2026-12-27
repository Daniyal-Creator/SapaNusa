import { UserRound } from "lucide-react";
import Link from "next/link";
import { QuickFriendButton } from "@/components/player/quick-friend-button";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { gameButtonClassName } from "@/components/ui/game-button";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";
import { publicProfilePath } from "@/lib/player";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardBadge } from "./leaderboard-badge";
import { ViewerPill } from "./viewer-pill";

const text = UI_TEXT.leaderboard;

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
  /** Keadaan pertemanan dengan Akun di baris ini; tidak ada untuk baris milik sendiri. */
  friendship?: FriendshipState;
};

/** Satu baris daftar: nomor Peringkat, foto, nama dengan Lencana dan XP kecil di bawahnya, lalu tombol profil dan pertemanan di kanan. */
export function LeaderboardRow({ entry, friendship }: LeaderboardRowProps) {
  return (
    <div
      className={`flex items-center gap-2.5 px-3 py-2.5 transition-colors sm:gap-3.5 sm:px-4 ${entry.isViewer ? "bg-highlight/85 ring-2 ring-inset ring-primary/45" : "bg-card hover:bg-surface/70"}`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl font-heading text-base font-extrabold shadow-xs sm:size-10 sm:text-lg ${entry.isViewer ? "bg-primary text-page" : "border border-border-deco/70 bg-surface text-primary"}`}
      >
        <span className="sr-only">{text.rank(entry.rank)}</span>
        <span aria-hidden="true">{entry.rank}</span>
      </span>
      <ProfileAvatar
        outfit={entry.nusaOutfit}
        photoUrl={entry.photoUrl}
        name={entry.nickname}
        size="small"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-1.5 font-heading font-extrabold text-heading">
          <span className="truncate">{entry.nickname}</span>
          {entry.isViewer && <ViewerPill className="shrink-0" />}
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted sm:gap-x-2.5 xl:flex-nowrap">
          <div className="shrink-0">
            <LeaderboardBadge topLanguageXp={entry.topLanguageXp} isCompact />
          </div>
          <span className="shrink-0 font-extrabold text-heading">
            {text.xp(entry.xp)}
          </span>
          <span className="w-full truncate xl:w-auto">{entry.region}</span>
        </div>
      </div>
      {!entry.isViewer && (
        <PlayerActions entry={entry} friendship={friendship} />
      )}
    </div>
  );
}

function PlayerActions({ entry, friendship }: LeaderboardRowProps) {
  return (
    <div className="flex shrink-0 items-center gap-1.5 pb-0.5 sm:gap-2">
      <Link
        href={publicProfilePath(entry.userId)}
        aria-label={UI_TEXT.player.visitProfileOf(entry.nickname)}
        title={UI_TEXT.player.visitProfile}
        className={gameButtonClassName({
          tone: "profile",
          sizeClassName: "size-9 md:w-auto md:px-3",
        })}
      >
        <UserRound className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">{UI_TEXT.player.visitProfile}</span>
      </Link>
      {/* Kunci ikut keadaan dari server agar tombol tidak basi setelah pertemanan diubah di halaman lain. */}
      <QuickFriendButton
        key={`${entry.userId}:${friendship}`}
        player={{ id: entry.userId, nickname: entry.nickname }}
        friendship={friendship}
        size="labelled"
      />
    </div>
  );
}
