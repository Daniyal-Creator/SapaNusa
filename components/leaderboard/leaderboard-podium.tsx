import { UserRound } from "lucide-react";
import { PlayerMenu } from "@/components/player/player-menu";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardBadge } from "./leaderboard-badge";
import { ViewerPill } from "./viewer-pill";
import { XpTag } from "./xp-tag";

const text = UI_TEXT.leaderboard;

// Urutan DOM tetap 1, 2, 3 untuk pembaca layar; tampilannya menaruh Peringkat 1 di tengah dan paling tinggi, warnanya mengikuti medali.
const PODIUM_PLACES = [
  { position: "order-2 mt-0", tone: "bg-gold-light border-gold" },
  { position: "order-1 mt-8", tone: "bg-silver-light border-silver" },
  { position: "order-3 mt-12", tone: "bg-bronze-light border-bronze" },
] as const;

type LeaderboardPodiumProps = {
  /** Tepat tiga slot berurutan Peringkat 1–3; null berarti slot kosong. */
  podium: (LeaderboardEntry | null)[];
  friendships: Record<string, FriendshipState>;
};

export function LeaderboardPodium({
  podium,
  friendships,
}: LeaderboardPodiumProps) {
  return (
    <ol
      aria-label={text.podiumLabel}
      className="grid grid-cols-3 items-start gap-2 sm:gap-4"
    >
      {PODIUM_PLACES.map(({ position, tone }, index) => {
        const entry = podium[index];
        const rank = index + 1;
        return (
          <li
            key={rank}
            className={`relative flex min-w-0 flex-col items-center gap-1.5 overflow-hidden rounded-2xl border-2 px-1.5 pt-3 pb-2 text-center ${position} ${tone} ${entry?.isViewer ? "ring-4 ring-primary" : ""}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1 font-heading text-6xl font-extrabold text-page/80 sm:text-7xl"
            >
              {rank}
            </span>
            <span className="sr-only">{text.rank(rank)}</span>
            {entry ? (
              <PodiumEntry entry={entry} friendships={friendships} />
            ) : (
              <EmptySlot />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function PodiumEntry({
  entry,
  friendships,
}: {
  entry: LeaderboardEntry;
  friendships: Record<string, FriendshipState>;
}) {
  return (
    <>
      <ProfileAvatar
        outfit={entry.nusaOutfit}
        photoUrl={entry.photoUrl}
        name={entry.nickname}
        size="medium"
      />
      <div className="w-full truncate font-heading font-extrabold text-heading">
        {entry.isViewer ? (
          entry.nickname
        ) : (
          <PlayerMenu
            player={{ id: entry.userId, nickname: entry.nickname }}
            friendship={friendships[entry.userId]}
            className="justify-center"
          />
        )}
      </div>
      {entry.isViewer && <ViewerPill />}
      <p className="w-full truncate text-xs text-muted">{entry.region}</p>
      <LeaderboardBadge topLanguageXp={entry.topLanguageXp} />
      <XpTag xp={entry.xp} className="bg-page/70" />
    </>
  );
}

function EmptySlot() {
  return (
    <>
      <span className="flex size-20 items-center justify-center rounded-full border-[3px] border-dashed border-disabled bg-page/60 sm:size-24">
        <UserRound className="size-10 text-disabled" aria-hidden="true" />
      </span>
      <p className="font-heading font-extrabold text-muted">{text.emptySlot}</p>
    </>
  );
}
