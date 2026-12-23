"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// Sama dengan kecepatan langkah Nusa di peta Ruang Peran, supaya gaya jalannya terasa sama.
const WALK_FRAME_MS = 90;

/**
 * Menandai maskot yang sedang berjalan masuk selama durationMs. Pemain yang memilih kurangi gerakan
 * langsung melihat maskot berdiri di tempatnya.
 */
export function useWalkIn(arrivesWalking: boolean, durationMs: number) {
  const [isWalking, setIsWalking] = useState(
    () => arrivesWalking && !prefersReducedMotion(),
  );

  useEffect(() => {
    if (!isWalking) return;
    const timer = window.setTimeout(() => setIsWalking(false), durationMs);
    return () => window.clearTimeout(timer);
  }, [isWalking, durationMs]);

  return isWalking;
}

/** Nomor frame jalan yang sedang tampil, berputar selama komponen pemakainya tampil. */
export function useWalkFrame(frameCount: number): number {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setFrameIndex((index) => (index + 1) % frameCount),
      WALK_FRAME_MS,
    );
    return () => window.clearInterval(timer);
  }, [frameCount]);

  return frameIndex;
}
