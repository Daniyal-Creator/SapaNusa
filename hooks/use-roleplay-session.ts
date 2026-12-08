import { useEffect, useRef, useState } from "react";
import type { Speaker } from "@/lib/adapters/call";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { Correction } from "@/lib/tutor/correction";
import { containsPhrase, getCompletedGoals } from "@/lib/game/roleplay-goals";
import {
  createWarningState,
  MAX_WARNINGS,
  reduceWarnings,
  type WarningEvent,
  type WarningKind,
} from "@/lib/game/roleplay-warnings";

export const SESSION_DURATION_MS = 5 * 60 * 1000;
const TICK_MS = 1_000;

export type TranscriptLine = { id: number; speaker: Speaker; text: string };

export type SessionStatus = "active" | "time-up" | "forfeited" | "ended";

export function useRoleplaySession(card: RoleplayCard) {
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [correctionCount, setCorrectionCount] = useState(0);
  // Koreksi per kalimat sendiri yang sudah diperiksa selama sesi; sisanya diperiksa server saat sesi selesai.
  const [corrections, setCorrections] = useState<Correction[]>([]);
  const [warningCount, setWarningCount] = useState(0);
  const [activeWarning, setActiveWarning] = useState<WarningKind | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [hasEnded, setHasEnded] = useState(false);
  const startedAtRef = useRef(0);
  const warningStateRef = useRef(createWarningState(0));
  const nextIdRef = useRef(1);

  const isTimeUp = elapsedMs >= SESSION_DURATION_MS;
  const isForfeited = warningCount >= MAX_WARNINGS;
  const status: SessionStatus = isForfeited
    ? "forfeited"
    : isTimeUp
      ? "time-up"
      : hasEnded
        ? "ended"
        : "active";
  const isActive = status === "active";

  function applyWarningEvent(event: WarningEvent) {
    const step = reduceWarnings(warningStateRef.current, event);
    warningStateRef.current = step.state;
    if (step.warning) {
      setWarningCount(step.state.count);
      setActiveWarning(step.warning);
    }
  }

  useEffect(() => {
    startedAtRef.current = Date.now();
    warningStateRef.current = createWarningState(startedAtRef.current);
  }, []);

  useEffect(() => {
    if (!isActive) return;
    const intervalId = setInterval(() => {
      const now = Date.now();
      setElapsedMs(now - startedAtRef.current);
      applyWarningEvent({ type: "tick", at: now });
    }, TICK_MS);
    return () => clearInterval(intervalId);
  }, [isActive]);

  function recordLine(speaker: Speaker, text: string) {
    if (!isActive) return;
    setLines((current) => [
      ...current,
      { id: nextIdRef.current++, speaker, text },
    ]);
    applyWarningEvent({
      type: "speech",
      at: Date.now(),
      // Setiap pemain hanya memeriksa kata kasar dari transkripnya sendiri.
      text: speaker === "self" ? text : "",
      hasKeyPhrase: card.goals.some(({ keyPhrase }) =>
        containsPhrase(text, keyPhrase),
      ),
    });
  }

  const ownLines = lines
    .filter(({ speaker }) => speaker === "self")
    .map(({ text }) => text);
  const ownSentences = ownLines.map((text) => ({
    text,
    correction:
      corrections.find(({ learnerSentence }) => learnerSentence === text) ??
      null,
  }));

  return {
    lines,
    ownLines,
    goals: getCompletedGoals(card.goals, ownLines),
    remainingMs: Math.max(0, SESSION_DURATION_MS - elapsedMs),
    ownSentences,
    correctionCount,
    addCorrections: (count: number) =>
      setCorrectionCount((current) => current + count),
    recordCorrection: (correction: Correction) => {
      setCorrections((current) => [...current, correction]);
      setCorrectionCount((current) => current + correction.mistakes.length);
    },
    warningCount,
    activeWarning,
    dismissWarning: () => setActiveWarning(null),
    status,
    isActive,
    recordLine,
    end: () => setHasEnded(true),
  };
}
