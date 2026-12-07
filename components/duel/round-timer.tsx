"use client";

import { useEffect, useState } from "react";
import { ROUND_DURATION_MS } from "@/lib/game/duel";
import { UI_TEXT } from "@/lib/ui-text";

const TICK_MS = 1_000;
const ROUND_SECONDS = ROUND_DURATION_MS / TICK_MS;
const URGENT_SECONDS = 3;
const RING_SIZE = 58;
const RING_CENTER = RING_SIZE / 2;
const RING_STROKE_WIDTH = 6;
const RING_RADIUS = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

type RoundTimerProps = {
  isRunning: boolean;
  onExpire: () => void;
};

// Beri key berbeda tiap Ronde agar hitungannya mulai dari awal.
export function RoundTimer({ isRunning, onExpire }: RoundTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);

  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(
      () => setSecondsLeft((seconds) => Math.max(0, seconds - 1)),
      TICK_MS,
    );
    return () => clearInterval(intervalId);
  }, [isRunning]);

  useEffect(() => {
    if (secondsLeft === 0) onExpire();
  }, [secondsLeft, onExpire]);

  const colorClass =
    secondsLeft <= URGENT_SECONDS ? "text-danger" : "text-primary-active";

  return (
    <div
      role="timer"
      aria-label={UI_TEXT.duel.timeLeft}
      className={`relative size-14.5 ${colorClass}`}
    >
      <svg
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        className="size-full -rotate-90"
        aria-hidden
      >
        <circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          strokeWidth={RING_STROKE_WIDTH}
          className="fill-surface stroke-surface-strong"
        />
        <circle
          cx={RING_CENTER}
          cy={RING_CENTER}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={RING_STROKE_WIDTH}
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={
            RING_CIRCUMFERENCE * (1 - secondsLeft / ROUND_SECONDS)
          }
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-heading text-xl font-extrabold">
        {secondsLeft}
      </span>
    </div>
  );
}
