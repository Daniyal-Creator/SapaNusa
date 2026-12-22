import { OutfitAvatar } from "@/components/victory/podium-avatar";
import { VictoryFinale } from "@/components/victory/victory-finale";
import type { DuelOutcome } from "@/lib/game/duel";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.duel;

type FinaleContestant = { name: string; health: number; outfit: NusaOutfit };

type DuelFinaleProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  player: FinaleContestant;
  opponent: FinaleContestant;
  onClose: () => void;
};

function toPodiumProfile({ name, health, outfit }: FinaleContestant) {
  return {
    name,
    score: text.finale.remainingHealth(health),
    avatar: <OutfitAvatar outfit={outfit} />,
  };
}

/** Podium dan banner juara setelah Adu Kosakata, sebelum layar hasil berisi XP dan kata yang terlewat. */
export function DuelFinale({
  outcome,
  languageCode,
  player,
  opponent,
  onClose,
}: DuelFinaleProps) {
  return (
    <VictoryFinale
      outcome={outcome}
      languageName={LANGUAGE_NAMES[languageCode]}
      contestants={{
        player: toPodiumProfile(player),
        opponent: toPodiumProfile(opponent),
      }}
      message={text.finale.message[outcome](opponent.name)}
      onClose={onClose}
    />
  );
}
