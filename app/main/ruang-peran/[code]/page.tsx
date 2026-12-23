import type { Metadata } from "next";
import Link from "next/link";
import { RoomInvite } from "@/components/play-invite/room-invite";
import { RoleplayRoom } from "@/components/room/roleplay-room";
import { PairSession } from "@/components/roleplay-session/pair-session";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner, requireOnboardedRoomPlayer } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { getRoleplayCard } from "@/lib/db/roleplay-cards";
import { findRoomPartnerName } from "@/lib/db/roleplay-room";
import { enterRoom } from "@/lib/db/rooms";
import { getLanguageOutfit } from "@/lib/game/lobby-mascot";
import { MATCHED_PARAM, MATCHED_VALUE } from "@/lib/game/roleplay-lobby";
import { getRoleplayLanguageOptions } from "@/lib/game/roleplay-language-options";
import { CAMERA_ON_VALUE, CAMERA_PARAM, ROOM_PATHS } from "@/lib/game/room";
import { announceRoomTaken } from "@/lib/realtime/play-invite-broadcasts";
import { getLanguageLevel } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.roleplay.pageTitle,
};

export default async function RoleplayRoomPage({
  params,
  searchParams,
}: PageProps<"/main/ruang-peran/[code]">) {
  const { code } = await params;
  await requireOnboardedRoomPlayer(ROOM_PATHS.roleplay(code));
  const result = await enterRoom(code);
  const room =
    result.ok && result.room.game === "roleplay" ? result.room : null;

  if (!room) {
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

  const learner = await getLearner();
  // Pemain kedua baru saja masuk, jadi Kartu Ajakan untuk Room ini berakhir.
  if (result.isNewPlayer) await announceRoomTaken(room.code);
  const self = {
    id: learner.id,
    name: learner.nickname,
    level: getLanguageLevel(learner, room.languageCode),
    outfit: getLanguageOutfit(room.languageCode),
  };
  const card = room.cardId ? await getRoleplayCard(room.cardId) : undefined;
  const query = await searchParams;
  const cameraParam = query[CAMERA_PARAM];
  const isCameraOn =
    cameraParam === undefined
      ? !(await getPreferences(learner.id)).isCameraOffAtStart
      : cameraParam === CAMERA_ON_VALUE;

  if (!card) {
    return (
      <RoleplayRoom
        roomCode={room.code}
        languageCode={room.languageCode}
        languages={await getRoleplayLanguageOptions(learner)}
        player={self}
        invite={<RoomInvite room={room} learnerId={learner.id} />}
        isHost={room.hostId === learner.id}
        isCameraOnAtStart={isCameraOn}
        isMatched={query[MATCHED_PARAM] === MATCHED_VALUE}
      />
    );
  }

  return (
    <PairSession
      roomCode={room.code}
      card={card}
      languageCode={room.languageCode}
      self={self}
      partnerName={
        (await findRoomPartnerName(room.code)) ?? UI_TEXT.report.unknownPartner
      }
      initialCameraOn={isCameraOn}
    />
  );
}
