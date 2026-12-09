import type { Metadata } from "next";
import Link from "next/link";
import { RoleplayRoom } from "@/components/room/roleplay-room";
import { PairSession } from "@/components/roleplay-session/pair-session";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getPreferences } from "@/lib/db/profile";
import { getRoleplayCard } from "@/lib/db/roleplay-cards";
import { findRoomPartnerName } from "@/lib/db/roleplay-room";
import { enterRoom } from "@/lib/db/rooms";
import { CAMERA_ON_VALUE, CAMERA_PARAM } from "@/lib/game/room";
import { getRoleplayAccess } from "@/lib/game/roleplay-access";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.roleplay.pageTitle,
};

export default async function RoleplayRoomPage({
  params,
  searchParams,
}: PageProps<"/main/ruang-peran/[code]">) {
  const { code } = await params;
  const result = await enterRoom(code);
  const room =
    result.ok && result.room.game === "roleplay" ? result.room : null;
  const access = room ? await getRoleplayAccess(room.languageCode) : null;

  if (!room || !access?.isUnlocked) {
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

  const { learner } = access;
  const card = room.cardId ? await getRoleplayCard(room.cardId) : undefined;
  if (!card) {
    return (
      <RoleplayRoom
        roomCode={room.code}
        languageCode={room.languageCode}
        player={{ id: learner.id, name: learner.nickname, level: access.level }}
      />
    );
  }

  const cameraParam = (await searchParams)[CAMERA_PARAM];
  return (
    <PairSession
      roomCode={room.code}
      card={card}
      languageCode={room.languageCode}
      self={{ id: learner.id, name: learner.nickname, level: access.level }}
      partnerName={
        (await findRoomPartnerName(room.code)) ?? UI_TEXT.report.unknownPartner
      }
      initialCameraOn={
        cameraParam === undefined
          ? !(await getPreferences(learner.id)).isCameraOffAtStart
          : cameraParam === CAMERA_ON_VALUE
      }
    />
  );
}
