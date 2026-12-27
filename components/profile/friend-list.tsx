"use client";

import { ChevronDown, ChevronRight, ChevronUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { PlayerCard } from "@/lib/db/player-cards";
import { FRIENDS_PATH } from "@/lib/friendship";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { publicProfilePath } from "@/lib/player";
import { PROFILE_FRIEND_PREVIEW_COUNT } from "@/lib/profile-layout";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.profile;
const MORE_CLASS_NAME =
  "flex items-center justify-center gap-1 rounded-xl py-1.5 text-sm font-extrabold text-primary hover:bg-surface";

type FriendListProps = {
  friends: PlayerCard[];
  /**
   * Profil Publik pemain lain: tanpa ajakan ke Papan Peringkat dan tanpa tautan ke tab Teman milik
   * sendiri; sisa Teman dibuka di tempat.
   */
  ownerName?: string;
};

/** Teman sebuah Akun di profil; setiap Teman membuka Profil Publiknya. */
export function FriendList({ friends, ownerName }: FriendListProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isOwnProfile = ownerName === undefined;

  if (friends.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-border-deco bg-surface px-4 py-5 text-center">
        <p className="text-sm text-muted">
          {isOwnProfile
            ? text.friendsEmpty
            : UI_TEXT.player.noFriends(ownerName)}
        </p>
        {isOwnProfile && (
          <Link
            href={LEADERBOARD_PATH}
            className="text-sm font-extrabold text-primary hover:underline"
          >
            {UI_TEXT.friends.openLeaderboard}
          </Link>
        )}
      </div>
    );
  }

  const hasMore = friends.length > PROFILE_FRIEND_PREVIEW_COUNT;
  const shownFriends = isExpanded
    ? friends
    : friends.slice(0, PROFILE_FRIEND_PREVIEW_COUNT);
  return (
    <div className="card flex flex-col gap-2 p-3">
      <ul className="grid grid-cols-4 gap-1">
        {shownFriends.map((friend) => (
          <li key={friend.id}>
            <Link
              href={publicProfilePath(friend.id)}
              aria-label={UI_TEXT.player.visitProfileOf(friend.nickname)}
              className="group flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2 transition-colors hover:bg-surface"
            >
              <span className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-105">
                <ProfileAvatar
                  outfit={friend.nusaOutfit}
                  photoUrl={friend.photoUrl}
                  name={friend.nickname}
                  size="podium-runner-up"
                />
              </span>
              <span className="w-full truncate text-center text-xs font-bold text-heading">
                {friend.nickname}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {hasMore && isOwnProfile && (
        <Link href={FRIENDS_PATH} className={MORE_CLASS_NAME}>
          {text.seeAllFriends(friends.length)}
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
      {hasMore && !isOwnProfile && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((wasExpanded) => !wasExpanded)}
          className={`${MORE_CLASS_NAME} cursor-pointer`}
        >
          {isExpanded
            ? UI_TEXT.player.showFewerFriends
            : text.seeAllFriends(friends.length)}
          {isExpanded ? (
            <ChevronUp className="size-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-4" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
