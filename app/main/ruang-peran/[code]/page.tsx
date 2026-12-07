import type { Metadata } from "next";
import Link from "next/link";
import { PairSession } from "@/components/roleplay-session/pair-session";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { SIMULATED_OPPONENTS } from "@/lib/adapters/matchmaking";
import { getRoleplayCard } from "@/lib/db/roleplay-cards";
import { findJoinableRoom } from "@/lib/db/rooms";
import { CAMERA_ON_VALUE, CAMERA_PARAM } from "@/lib/game/room";
import { getRoleplayAccess } from "@/lib/game/roleplay-access";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.roleplay.pageTitle,
};

export default async function RoleplaySessionPage({
  params,
  searchParams,
}: PageProps<"/main/ruang-peran/[code]">) {
  const { code } = await params;
  const result = await findJoinableRoom(code);
  const room =
    result.ok && result.room.game === "roleplay" ? result.room : null;
  const card = room?.cardId ? await getRoleplayCard(room.cardId) : undefined;
  const access = room ? await getRoleplayAccess(room.languageCode) : null;

  if (!room || !card || !access?.isUnlocked) {
    return (
      <StatusMessage
        mood="think"
        title={UI_TEXT.roleplay.notFoundTitle}
        description={
          UI_TEXT.play.joinErrors[result.ok ? "not-found" : result.error]
        }
      >
        <Link href="/main" className={buttonClassName()}>
          {UI_TEXT.room.backToPlay}
        </Link>
      </StatusMessage>
    );
  }

  return (
    <PairSession
      roomCode={room.code}
      card={card}
      languageCode={room.languageCode}
      level={access.level}
      // shortcut: nama lawan dari simulasi pencarian; ambil dari room_players saat backend dipasang.
      partnerName={SIMULATED_OPPONENTS[room.languageCode].name}
      initialCameraOn={(await searchParams)[CAMERA_PARAM] === CAMERA_ON_VALUE}
    />
  );
}
