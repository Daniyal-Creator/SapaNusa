"use client";

import { Gamepad2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PlayerMenu } from "@/components/player/player-menu";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { buttonClassName } from "@/components/ui/button";
import { ROOM_PATHS } from "@/lib/game/room";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getInviteCardStatus, type PlayInviteCard } from "@/lib/play-invite";
import { findPresetMessage } from "@/lib/play-invite-messages";
import { formatMinutesSeconds } from "@/lib/time-format";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.playInvite;
const CLOCK_TICK_MS = 1_000;

type InviteCardProps = {
  card: PlayInviteCard;
  viewerId: string;
};

function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const intervalId = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(intervalId);
  }, []);
  return now;
}

/** Kartu Ajakan: pengirim, Pesan Siap Pakai, game, bahasa, jumlah pemain, sisa waktu, dan tombol Gabung. */
export function InviteCard({ card, viewerId }: InviteCardProps) {
  const now = useNow();
  const status = getInviteCardStatus(card.room, now);
  const message = findPresetMessage(card.languageCode, card.messageId);
  const isOwn = card.sender.id === viewerId;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border-2 border-plum-dark bg-plum p-3 text-page shadow-card">
      <header className="flex items-center gap-2.5">
        <ProfileAvatar
          outfit={card.sender.nusaOutfit}
          photoUrl={card.sender.photoUrl}
          name={card.sender.nickname}
          size="small"
        />
        <div className="min-w-0 flex-1 font-heading font-extrabold">
          {isOwn ? (
            text.own
          ) : (
            <PlayerMenu player={card.sender} className="text-page" />
          )}
        </div>
      </header>
      {message && (
        <p lang={card.languageCode} className="font-bold">
          {message.text}{" "}
          <span lang="id" className="text-sm font-normal opacity-80">
            ({message.indonesianMeaning})
          </span>
        </p>
      )}
      <div className="flex items-center gap-3 rounded-xl bg-page/15 p-2.5">
        <Gamepad2 className="size-8 shrink-0" aria-hidden="true" />
        <div className="flex min-w-0 flex-1 flex-col text-sm">
          <span className="font-heading text-base font-extrabold">
            {UI_TEXT.play[card.game].title} ·{" "}
            {LANGUAGE_NAMES[card.languageCode]}
          </span>
          <span>
            {text.players(card.room.playerCount)}
            {status === "active" &&
              ` · ${text.timeLeft(formatMinutesSeconds(card.room.expiresAt - now))}`}
          </span>
        </div>
      </div>
      {status === "active" ? (
        !isOwn && (
          <Link
            href={ROOM_PATHS[card.game](card.roomCode)}
            className={buttonClassName("secondary", "min-h-11 w-full")}
          >
            {text.join}
          </Link>
        )
      ) : (
        <p className="rounded-full bg-page/20 py-2 text-center text-sm font-extrabold">
          {text.status[status]}
        </p>
      )}
    </article>
  );
}
