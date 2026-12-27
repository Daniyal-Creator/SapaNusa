"use client";

import { Clock, UserCheck, UserPlus, type LucideIcon } from "lucide-react";
import { createPortal } from "react-dom";
import {
  gameButtonClassName,
  type GameButtonTone,
} from "@/components/ui/game-button";
import { Toast } from "@/components/ui/toast";
import { useFriendship } from "@/hooks/use-friendship";
import { useToast } from "@/hooks/use-toast";
import type { FriendshipAction, FriendshipState } from "@/lib/friendship";
import type { PlayerIdentity } from "@/lib/player";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

type QuickFriendView = {
  label: string;
  Icon: LucideIcon;
  tone: GameButtonTone;
  /** Tanpa tindakan, keadaan hanya ditampilkan; membatalkan atau menghapus Teman tetap lewat Profil Publik. */
  action?: FriendshipAction;
};

const VIEWS: Record<Exclude<FriendshipState, "self">, QuickFriendView> = {
  none: { label: text.add, Icon: UserPlus, tone: "add", action: "send" },
  incoming: {
    label: text.accept,
    Icon: UserPlus,
    tone: "accept",
    action: "accept",
  },
  outgoing: { label: text.requestSent, Icon: Clock, tone: "pending" },
  friends: { label: text.isFriend, Icon: UserCheck, tone: "friends" },
};

const SIZE_CLASSES = {
  coin: "size-7 sm:size-8",
  labelled: "size-9 md:w-40 md:px-3",
} as const;

type QuickFriendButtonProps = {
  player: PlayerIdentity;
  friendship?: FriendshipState;
  /** "coin" selalu ikon bundar; "labelled" menampilkan tulisan mulai layar md. */
  size: keyof typeof SIZE_CLASSES;
};

/** Tombol pertemanan satu ketukan yang langsung terlihat di samping nama pemain. */
export function QuickFriendButton({
  player,
  friendship,
  size,
}: QuickFriendButtonProps) {
  const { message, showToast } = useToast();
  const { state, isPending, run } = useFriendship({
    playerId: player.id,
    initialState: friendship,
    onFailure: () => showToast(text.actionFailed),
  });

  if (!state || state === "self") return null;
  const { label, Icon, tone, action } = VIEWS[state];
  const accessibleLabel = text.quickLabel(label, player.nickname);
  const isCoin = size === "coin";
  const className = gameButtonClassName({
    tone,
    sizeClassName: SIZE_CLASSES[size],
    isPressable: Boolean(action),
    isCoin,
    hasJustChanged: state !== friendship,
  });
  const content = (
    <>
      <Icon
        className={`shrink-0 ${isCoin ? "size-3.5 sm:size-4" : "size-4"}`}
        aria-hidden="true"
      />
      {!isCoin && <span className="hidden truncate md:inline">{label}</span>}
    </>
  );

  if (!action) {
    return (
      <span
        role="img"
        aria-label={accessibleLabel}
        title={label}
        className={className}
      >
        {content}
      </span>
    );
  }
  return (
    <>
      <button
        type="button"
        aria-label={accessibleLabel}
        title={label}
        disabled={isPending}
        onClick={() => run(action)}
        className={className}
      >
        {content}
      </button>
      {/* Leluhur yang beranimasi mengurung posisi fixed, jadi pesan dirender langsung di body. */}
      {message && createPortal(<Toast message={message} />, document.body)}
    </>
  );
}
