"use client";

import {
  Clock,
  MessagesSquare,
  Swords,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { PlayerMenu } from "@/components/player/player-menu";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { useNow } from "@/hooks/use-now";
import type { GameKind } from "@/lib/game/game-gates";
import { MAX_ROOM_PLAYERS, ROOM_PATHS } from "@/lib/game/room";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getInviteCardStatus, type PlayInviteCard } from "@/lib/play-invite";
import { findPresetMessage } from "@/lib/play-invite-messages";
import { formatClockTime, formatMinutesSeconds } from "@/lib/time-format";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.playInvite;
const GAME_ICONS: Record<GameKind, LucideIcon> = {
  duel: Swords,
  roleplay: MessagesSquare,
};

type InviteCardProps = {
  card: PlayInviteCard;
  viewerId: string;
};

/** Kartu Ajakan sebagai satu pesan chat: pengirim dan jam, Pesan Siap Pakai, lalu kartu game dengan tombol Gabung. */
export function InviteCard({ card, viewerId }: InviteCardProps) {
  const now = useNow();
  // Sebelum jam browser berjalan, kedaluwarsa belum dihitung; status lain sudah pasti dari Room.
  const status = getInviteCardStatus(card.room, now ?? 0);
  const message = findPresetMessage(card.languageCode, card.messageId);
  const isOwn = card.sender.id === viewerId;
  const GameIcon = GAME_ICONS[card.game];

  return (
    <article className="flex gap-3">
      <ProfileAvatar
        outfit={card.sender.nusaOutfit}
        photoUrl={card.sender.photoUrl}
        name={card.sender.nickname}
        size="small"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <header className="flex items-baseline gap-2">
          <div className="min-w-0 font-heading font-extrabold text-heading">
            {isOwn ? text.own : <PlayerMenu player={card.sender} />}
          </div>
          <time
            dateTime={new Date(card.sentAt).toISOString()}
            className="shrink-0 text-xs text-muted"
          >
            {formatClockTime(card.sentAt)}
          </time>
        </header>
        {message && (
          <p lang={card.languageCode} className="font-semibold text-heading">
            {message.text}{" "}
            <span lang="id" className="text-sm font-normal text-muted">
              ({message.indonesianMeaning})
            </span>
          </p>
        )}
        <div className="flex max-w-sm flex-col gap-3 rounded-2xl bg-linear-to-br from-plum to-plum-dark p-3 text-page shadow-card">
          <p className="text-xs font-extrabold tracking-wide uppercase opacity-80">
            {text.cardLabel}
          </p>
          <div className="flex items-center gap-3">
            <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-page/15">
              <GameIcon className="size-8" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5 text-sm">
              <span className="font-heading text-lg leading-tight font-extrabold">
                {UI_TEXT.play[card.game].title}
              </span>
              <span className="font-bold">
                {LANGUAGE_NAMES[card.languageCode]}
              </span>
              {status === "active" && now !== null && (
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {text.timeLeft(
                    formatMinutesSeconds(card.room.expiresAt - now),
                  )}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Users className="size-3.5" aria-hidden="true" />
                {text.players(card.room.playerCount, MAX_ROOM_PLAYERS)}
              </span>
            </div>
          </div>
          {status === "active" ? (
            !isOwn && (
              <Link
                href={ROOM_PATHS[card.game](card.roomCode)}
                className="flex min-h-11 items-center justify-center rounded-xl bg-page font-heading font-extrabold text-heading transition-colors hover:bg-highlight"
              >
                {text.join}
              </Link>
            )
          ) : (
            <p className="rounded-xl bg-page/20 py-2.5 text-center text-sm font-extrabold">
              {text.status[status]}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
