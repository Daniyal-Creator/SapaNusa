import { isLanguageCode, LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

export type PlayHistoryGame = "duel" | "roleplay" | "ai-practice";
export type PlayOutcome = "win" | "lose" | "finished";
export type PlaySource = keyof typeof UI_TEXT.profile.historyResults;

export type PlayHistoryEntry = {
  id: string;
  game: PlayHistoryGame;
  title: string;
  playedAt: string;
  result: string;
  outcome: PlayOutcome;
  xp: number;
};

export type PlayXpEvent = {
  id: string;
  source: PlaySource;
  languageCode: string;
  amount: number;
  createdAt: Date;
};

export const PLAY_SOURCES = Object.keys(
  UI_TEXT.profile.historyResults,
) as PlaySource[];

export function isPlaySource(source: string): source is PlaySource {
  return source in UI_TEXT.profile.historyResults;
}

const GAME_BY_SOURCE: Record<PlaySource, PlayHistoryGame> = {
  duel_win: "duel",
  duel_lose: "duel",
  roleplay: "roleplay",
  ai_practice: "ai-practice",
};

const OUTCOME_BY_SOURCE: Record<PlaySource, PlayOutcome> = {
  duel_win: "win",
  duel_lose: "lose",
  roleplay: "finished",
  ai_practice: "finished",
};

const PLAYED_AT_FORMAT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

// Riwayat main dibaca dari catatan XP game dan Latihan AI.
export function toPlayHistoryEntry({
  id,
  source,
  languageCode,
  amount,
  createdAt,
}: PlayXpEvent): PlayHistoryEntry {
  const game = GAME_BY_SOURCE[source];
  const languageName = isLanguageCode(languageCode)
    ? LANGUAGE_NAMES[languageCode]
    : languageCode;

  return {
    id,
    game,
    title: UI_TEXT.profile.historyTitle(
      UI_TEXT.profile.historyGames[game],
      languageName,
    ),
    playedAt: PLAYED_AT_FORMAT.format(createdAt),
    result: UI_TEXT.profile.historyResults[source],
    outcome: OUTCOME_BY_SOURCE[source],
    xp: amount,
  };
}
