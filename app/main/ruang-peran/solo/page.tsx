import type { Metadata } from "next";
import Link from "next/link";
import { SoloSession } from "@/components/roleplay-session/solo-session";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner } from "@/lib/db/learning";
import { getRoleplayCards } from "@/lib/db/roleplay-cards";
import { REQUIRED_COMPLETED_UNITS } from "@/lib/game/game-gates";
import { getRoleplayAccess } from "@/lib/game/roleplay-access";
import { SOLO_CARD_PARAM } from "@/lib/game/room";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.roleplay.soloTitle,
};

export default async function SoloRoleplayPage({
  searchParams,
}: PageProps<"/main/ruang-peran/solo">) {
  const query = await searchParams;
  const learner = await getLearner();
  const { code: languageCode } = getActiveTargetLanguage(
    learner,
    query[LANGUAGE_PARAM],
  );
  const access = await getRoleplayAccess(languageCode);

  if (!access.isUnlocked) {
    return (
      <StatusMessage
        mood="think"
        title={UI_TEXT.roleplay.soloTitle}
        description={UI_TEXT.matchmaking.setup.locked(
          REQUIRED_COMPLETED_UNITS.roleplay,
          LANGUAGE_NAMES[languageCode],
        )}
      >
        <Link href="/main" className={buttonClassName()}>
          {UI_TEXT.room.backToPlay}
        </Link>
      </StatusMessage>
    );
  }

  const cards = await getRoleplayCards(languageCode, access.level);
  // Tanpa kartu pilihan, Nusa memakai kartu teratas untuk Level pemain.
  const card =
    cards.find(({ id }) => id === query[SOLO_CARD_PARAM]) ?? cards[0];

  return (
    <SoloSession
      learnerId={learner.id}
      card={card}
      languageCode={languageCode}
      level={access.level}
    />
  );
}
