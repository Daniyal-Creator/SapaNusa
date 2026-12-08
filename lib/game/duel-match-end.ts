import type { VocabularyEntry } from "@/lib/db/vocabulary";
import { getDuelXpReward } from "@/lib/xp";
import { getDuelOutcome, type DuelState } from "./duel";
import type { MatchEnd } from "./duel-events";

// Hasil akhir tiap pemain manusia; Bot Latihan tidak mendapat XP.
export function buildMatchEnd(
  state: DuelState,
  humanIds: string[],
  wordForRound: (round: number) => VocabularyEntry | undefined,
): MatchEnd {
  return {
    results: Object.fromEntries(
      humanIds.map((playerId) => {
        const outcome = getDuelOutcome(state, playerId);
        const missedWords = state.wrongRounds[playerId].flatMap((round) => {
          const entry = wordForRound(round);
          return entry ? [entry] : [];
        });
        return [
          playerId,
          { outcome, xp: getDuelXpReward(outcome), missedWords },
        ];
      }),
    ),
  };
}
