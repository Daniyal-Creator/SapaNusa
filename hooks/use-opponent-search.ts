import { useEffect, useRef, useState } from "react";
import {
  simulatedOpponentSearch,
  type FoundOpponent,
  type OpponentSearcher,
} from "@/lib/adapters/matchmaking";
import { getLevelGap, shouldOfferExpansion } from "@/lib/game/matchmaking";
import type { LanguageCode } from "@/lib/languages";

const TICK_MS = 1_000;

type SearchPhase = "idle" | "searching" | "found";

type UseOpponentSearchOptions = {
  languageCode: LanguageCode;
  level: number;
  search?: OpponentSearcher;
};

export function useOpponentSearch({
  languageCode,
  level,
  search = simulatedOpponentSearch,
}: UseOpponentSearchOptions) {
  const [phase, setPhase] = useState<SearchPhase>("idle");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasAnsweredOffer, setHasAnsweredOffer] = useState(false);
  const [opponent, setOpponent] = useState<FoundOpponent | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval>>(undefined);

  function stopSearching() {
    abortRef.current?.abort();
    abortRef.current = null;
    clearInterval(tickRef.current);
  }

  useEffect(() => stopSearching, []);

  async function runSearch(expanded: boolean) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const found = await search(
        { languageCode, level, maxLevelGap: getLevelGap(expanded) },
        controller.signal,
      );
      stopSearching();
      setOpponent(found);
      setPhase("found");
    } catch {
      // Pencarian yang dibatalkan atau diganti perluasan tidak perlu ditampilkan.
    }
  }

  function start() {
    stopSearching();
    const startedAt = Date.now();
    setPhase("searching");
    setElapsedMs(0);
    setIsExpanded(false);
    setHasAnsweredOffer(false);
    setOpponent(null);
    tickRef.current = setInterval(
      () => setElapsedMs(Date.now() - startedAt),
      TICK_MS,
    );
    void runSearch(false);
  }

  function expand() {
    setIsExpanded(true);
    setHasAnsweredOffer(true);
    void runSearch(true);
  }

  function cancel() {
    stopSearching();
    setPhase("idle");
  }

  return {
    phase,
    elapsedMs,
    isExpanded,
    opponent,
    isOfferOpen:
      phase === "searching" &&
      shouldOfferExpansion({ elapsedMs, isExpanded, hasAnsweredOffer }),
    start,
    expand,
    keepWaiting: () => setHasAnsweredOffer(true),
    cancel,
  };
}
