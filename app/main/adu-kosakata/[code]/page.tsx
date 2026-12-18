import type { Metadata } from "next";
import Link from "next/link";
import { RoomInvite } from "@/components/play-invite/room-invite";
import { DuelRoom } from "@/components/room/duel-room";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner, requireOnboardedRoomPlayer } from "@/lib/db/learning";
import { enterRoom } from "@/lib/db/rooms";
import { pickPlayerOutfit } from "@/lib/game/lobby-mascot";
import { ROOM_PATHS } from "@/lib/game/room";
import { announceRoomTaken } from "@/lib/realtime/play-invite-broadcasts";
import { UI_TEXT } from "@/lib/ui-text";
import { getLanguageLevel } from "@/lib/target-language";

const text = UI_TEXT.room;

export async function generateMetadata({
  params,
}: PageProps<"/main/adu-kosakata/[code]">): Promise<Metadata> {
  return { title: text.pageTitle((await params).code) };
}

function BackToPlay() {
  return (
    <Link href="/main" className={buttonClassName()}>
      {text.backToPlay}
    </Link>
  );
}

export default async function DuelRoomPage({
  params,
}: PageProps<"/main/adu-kosakata/[code]">) {
  const { code } = await params;
  await requireOnboardedRoomPlayer(ROOM_PATHS.duel(code));
  const result = await enterRoom(code);

  if (!result.ok || result.room.game !== "duel") {
    return (
      <StatusMessage
        mood="think"
        title={text.notFoundTitle}
        description={
          UI_TEXT.play.joinErrors[result.ok ? "not-found" : result.error]
        }
      >
        <BackToPlay />
      </StatusMessage>
    );
  }

  const { room } = result;
  const learner = await getLearner();
  // Pemain kedua baru saja masuk, jadi Kartu Ajakan untuk Room ini berakhir.
  if (result.isNewPlayer) await announceRoomTaken(room.code);

  return (
    <DuelRoom
      roomCode={room.code}
      languageCode={room.languageCode}
      player={{
        id: learner.id,
        name: learner.nickname,
        level: getLanguageLevel(learner, room.languageCode),
        isBot: false,
      }}
      invite={<RoomInvite room={room} learnerId={learner.id} />}
      outfit={pickPlayerOutfit(learner.province, learner.id)}
      isHost={room.hostId === learner.id}
    />
  );
}
