import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardBadge } from "./leaderboard-badge";
import { LeaderboardName } from "./leaderboard-name";
import { ViewerPill } from "./viewer-pill";
import { XpTag } from "./xp-tag";

const text = UI_TEXT.leaderboard;

type LeaderboardRowProps = {
  entry: LeaderboardEntry;
  /** Keadaan pertemanan dengan Akun di baris ini; tidak ada untuk baris milik sendiri. */
  friendship?: FriendshipState;
};

/** Satu baris daftar: nomor Peringkat, foto, nama dan daerah, Lencana, lalu XP di kanan seperti papan klasemen. */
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
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="min-w-0 truncate font-heading font-extrabold text-heading sm:flex-1">
          <LeaderboardName entry={entry} friendship={friendship} />
          {entry.isViewer && <ViewerPill className="ml-1.5" />}
        </div>
        <p className="min-w-0 truncate text-xs text-muted sm:w-36">
          {entry.region}
        </p>
      </div>
      <div className="shrink-0 sm:w-40">
        <LeaderboardBadge topLanguageXp={entry.topLanguageXp} />
      </div>
      <XpTag
        xp={entry.xp}
        className={entry.isViewer ? "bg-page/90 shadow-xs" : ""}
      />
    </div>
  );
}
