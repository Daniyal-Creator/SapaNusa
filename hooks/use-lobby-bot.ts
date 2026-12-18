"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { BOT_PLAYER_ID } from "@/lib/game/bot";
import { getBotOutfit } from "@/lib/game/lobby-mascot";
import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";

// Jeda agar pemain sempat melihat bot masuk dan bersorak siap sebelum permainan dimulai.
const BOT_START_DELAY_MS = 1500;

/** Satu tempat pemain di ruang tunggu, diisi pemain sungguhan atau bot. */
export type LobbySeat = {
  id: string;
  name: string;
  outfit: NusaOutfit;
  isReady: boolean;
};

type UseLobbyBotOptions = {
  languageCode: LanguageCode;
  hasFriend: boolean;
  isSelfReady: boolean;
  onStartWithBot: () => void;
};

// Bot hanya ada di perangkat pembuat Room sampai permainan dimulai, jadi teman yang masuk tidak melihatnya.
export function useLobbyBot({
  languageCode,
  hasFriend,
  isSelfReady,
  onStartWithBot,
}: UseLobbyBotOptions) {
  const [hasBot, setHasBot] = useState(false);

  // Teman yang masuk langsung menggantikan posisi bot.
  if (hasBot && hasFriend) setHasBot(false);

  const startWithBot = useEffectEvent(onStartWithBot);
  useEffect(() => {
    if (!hasBot || !isSelfReady) return;
    const timer = window.setTimeout(startWithBot, BOT_START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [hasBot, isSelfReady]);

  const bot: LobbySeat | null = hasBot
    ? {
        id: BOT_PLAYER_ID,
        name: UI_TEXT.duel.practiceBotName,
        outfit: getBotOutfit(languageCode),
        isReady: true,
      }
    : null;

  return {
    bot,
    addBot: () => setHasBot(true),
    removeBot: () => setHasBot(false),
  };
}
