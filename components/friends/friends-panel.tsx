import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "@/components/ui/button";
import type { FriendRequestLists } from "@/lib/db/friends";
import type { PlayerCard } from "@/lib/db/player-cards";
import type { FriendshipState } from "@/lib/friendship";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { friendsTabHref } from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";
import { PlayerCardRow } from "./player-card-row";

const text = UI_TEXT.friends;

type FriendsPanelProps = {
  friends: PlayerCard[];
  requests: FriendRequestLists;
};

/** Tab Teman: Permintaan Pertemanan yang masuk dan terkirim, lalu daftar Teman. */
export function FriendsPanel({ friends, requests }: FriendsPanelProps) {
  return (
    <div className="flex flex-col gap-6">
      <PlayerList
        heading={text.incomingHeading}
        players={requests.incoming}
        friendship="incoming"
      />
      <PlayerList
        heading={text.outgoingHeading}
        players={requests.outgoing}
        friendship="outgoing"
      />
      <PlayerList
        heading={text.friendsHeading(friends.length)}
        players={friends}
        friendship="friends"
        emptyState={
          <div className="card flex flex-col items-start gap-3 p-4">
            <p className="text-sm text-muted">{text.empty}</p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={LEADERBOARD_PATH}
                className={buttonClassName("secondary")}
              >
                {text.openLeaderboard}
              </Link>
              <Link
                href={friendsTabHref("global")}
                className={buttonClassName("secondary")}
              >
                {text.openBoards}
              </Link>
            </div>
          </div>
        }
      />
    </div>
  );
}

type PlayerListProps = {
  heading: string;
  players: PlayerCard[];
  friendship: FriendshipState;
  /** Tampil bila daftar kosong; tanpa nilai, bagian ini disembunyikan. */
  emptyState?: ReactNode;
};

function PlayerList({
  heading,
  players,
  friendship,
  emptyState,
}: PlayerListProps) {
  if (players.length === 0 && !emptyState) return null;
  return (
    <section aria-label={heading} className="flex flex-col gap-3">
      <h2 className="text-xl">{heading}</h2>
      {players.length === 0 ? (
        emptyState
      ) : (
        <ul className="flex flex-col gap-2">
          {players.map((player) => (
            <li key={player.id}>
              <PlayerCardRow player={player} friendship={friendship} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
