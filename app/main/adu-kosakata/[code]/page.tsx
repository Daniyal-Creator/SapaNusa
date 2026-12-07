import type { Metadata } from "next";
import Link from "next/link";
import { DuelRoom } from "@/components/room/duel-room";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner, getUnits } from "@/lib/db/learning";
import { findJoinableRoom } from "@/lib/db/rooms";
import { getVocabulary } from "@/lib/db/vocabulary";
import {
  countCompletedUnits,
  isGameUnlocked,
  REQUIRED_COMPLETED_UNITS,
} from "@/lib/game/game-gates";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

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
  const result = await findJoinableRoom(code);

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
  const completedUnits = countCompletedUnits(await getUnits(room.languageCode));
  // Alamat arena bisa diketik langsung, jadi syarat Unit diperiksa lagi di sini.
  if (!isGameUnlocked("duel", completedUnits)) {
    return (
      <StatusMessage
        mood="think"
        title={text.lockedTitle}
        description={UI_TEXT.play.locked(
          REQUIRED_COMPLETED_UNITS.duel,
          LANGUAGE_NAMES[room.languageCode],
        )}
      >
        <BackToPlay />
      </StatusMessage>
    );
  }

  const targetLanguage = learner.targetLanguages.find(
    ({ code: languageCode }) => languageCode === room.languageCode,
  );

  return (
    <DuelRoom
      roomCode={room.code}
      languageCode={room.languageCode}
      vocabulary={await getVocabulary(room.languageCode)}
      player={{
        id: learner.id,
        name: learner.nickname,
        level: getLevelProgress(targetLanguage?.xp ?? 0).level,
        isBot: false,
      }}
    />
  );
}
