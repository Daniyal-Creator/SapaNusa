"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { InviteCard } from "@/components/play-invite/invite-card";
import { Dialog } from "@/components/ui/dialog";
import { usePrivateChannel } from "@/hooks/use-private-channel";
import {
  PLAY_INVITE_EVENT,
  playInviteCardSchema,
  ROOM_FILLED_EVENT,
  roomFilledPayloadSchema,
  type PlayInviteCard,
} from "@/lib/play-invite";
import { MAX_ROOM_PLAYERS } from "@/lib/game/room";
import { accountTopic } from "@/lib/realtime/topics";
import { UI_TEXT } from "@/lib/ui-text";

type NotificationListenerProps = { accountId: string };

/** Mendengar channel Akun di semua halaman: memuat ulang data kabar, dan memunculkan Ajakan Main yang baru masuk. */
export function NotificationListener({ accountId }: NotificationListenerProps) {
  const router = useRouter();
  const [popupCard, setPopupCard] = useState<PlayInviteCard | null>(null);

  function markRoomFilled(roomCode: string) {
    setPopupCard((card) =>
      card?.roomCode === roomCode
        ? { ...card, room: { ...card.room, playerCount: MAX_ROOM_PLAYERS } }
        : card,
    );
  }

  usePrivateChannel(accountTopic(accountId), (name, payload) => {
    router.refresh();
    if (name === PLAY_INVITE_EVENT) {
      const card = playInviteCardSchema.safeParse(payload);
      if (card.success) setPopupCard(card.data);
    }
    if (name === ROOM_FILLED_EVENT) {
      const filled = roomFilledPayloadSchema.safeParse(payload);
      if (filled.success) markRoomFilled(filled.data.roomCode);
    }
  });

  return (
    <Dialog
      open={popupCard !== null}
      onClose={() => setPopupCard(null)}
      title={UI_TEXT.playInvite.popupTitle}
    >
      {popupCard && <InviteCard card={popupCard} viewerId={accountId} />}
    </Dialog>
  );
}
