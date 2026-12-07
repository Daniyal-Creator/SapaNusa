"use client";

import { useState } from "react";
import { FocusPlaceholder } from "@/components/shell/focus-placeholder";
import { useIsClient } from "@/hooks/use-is-client";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import type { LanguageCode } from "@/lib/languages";
import { DuelMatch, type DuelPlayer } from "./duel-match";

type DuelArenaProps = {
  languageCode: LanguageCode;
  vocabulary: VocabularyEntry[];
  player: DuelPlayer;
  opponent: DuelPlayer;
};

// Soal diacak di klien, jadi arena baru dirender setelah hidrasi agar HTML server dan klien sama.
export function DuelArena(props: DuelArenaProps) {
  const isClient = useIsClient();
  const [matchNumber, setMatchNumber] = useState(1);

  if (!isClient) return <FocusPlaceholder />;

  return (
    <DuelMatch
      key={`${props.languageCode}-${matchNumber}`}
      {...props}
      onPlayAgain={() => setMatchNumber((number) => number + 1)}
    />
  );
}
