"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

type CountUpOptions = {
  from: number;
  to: number;
  durationMs: number;
  delayMs?: number;
};

function easeOutCubic(progress: number): number {
  return 1 - (1 - progress) ** 3;
}

/** Angka yang berjalan naik dari `from` ke `to`, untuk menghitung skor dan XP secara bertahap. */
export function useCountUp({
  from,
  to,
  durationMs,
  delayMs = 0,
}: CountUpOptions): number {
  const [value, setValue] = useState(from);

  useEffect(() => {
    let frameId = 0;
    let startTime: number | null = null;

    function step(timestamp: number) {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / durationMs, 1);
      setValue(Math.round(from + (to - from) * easeOutCubic(progress)));
      if (progress < 1) frameId = requestAnimationFrame(step);
    }

    const shouldSkip = prefersReducedMotion();
    const timeoutId = setTimeout(
      () => {
        frameId = shouldSkip
          ? requestAnimationFrame(() => setValue(to))
          : requestAnimationFrame(step);
      },
      shouldSkip ? 0 : delayMs,
    );

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(frameId);
    };
  }, [from, to, durationMs, delayMs]);

  return value;
}
