import { useEffect, useRef, useState } from "react";
import type { Speaker } from "@/lib/adapters/call";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { RoleplayOutcome } from "@/lib/game/room";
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

export type SessionSummary = {
  outcome: RoleplayOutcome;
  warningCount: number;
};

export type SessionStatus = "active" | "time-up" | "forfeited" | "ended";

// Waktu sesi baru berjalan setelah lawan tersambung.
export function useRoleplaySession(card: RoleplayCard, hasStarted: boolean) {
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [correctionCount, setCorrectionCount] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [activeWarning, setActiveWarning] = useState<WarningKind | null>(null);
  // Saran dari AI saat percakapan keluar topik; kosong berarti tampilkan contoh kalimat kartu.
  const [topicHint, setTopicHint] = useState("");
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
    if (!hasStarted) return;
    startedAtRef.current = Date.now();
    warningStateRef.current = createWarningState(startedAtRef.current);
  }, [hasStarted]);

  useEffect(() => {
    if (!isActive || !hasStarted) return;
    const intervalId = setInterval(() => {
      const now = Date.now();
      setElapsedMs(now - startedAtRef.current);
      applyWarningEvent({ type: "tick", at: now });
    }, TICK_MS);
    return () => clearInterval(intervalId);
  }, [isActive, hasStarted]);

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
  const goals = getCompletedGoals(card.goals, ownLines);
  const summary: SessionSummary = {
    outcome: status === "forfeited" ? "forfeited" : "completed",
    warningCount,
  };

  return {
    lines,
    goals,
    summary,
    remainingMs: Math.max(0, SESSION_DURATION_MS - elapsedMs),
    correctionCount,
    addCorrections: (count: number) =>
      setCorrectionCount((current) => current + count),
    warningCount,
    activeWarning,
    topicHint,
    reportTopic: (isOnTopic: boolean, hint: string) => {
      if (!isActive) return;
      setTopicHint(isOnTopic ? "" : hint.trim());
      applyWarningEvent({ type: "topic", at: Date.now(), isOnTopic });
    },
    dismissWarning: () => setActiveWarning(null),
    status,
    isActive,
    recordLine,
    end: () => setHasEnded(true),
  };
}
