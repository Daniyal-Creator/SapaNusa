"use client";

import { useEffect, useState } from "react";
import type { LobbySeat } from "@/hooks/use-lobby-bot";

/** Lama asap keluar menutupi lalu membelah; sama dengan --leave-duration pada maskot yang keluar. */
export const SEAT_LEAVE_DURATION_MS = 1400;

// Menahan pemain atau bot yang baru keluar sebentar, supaya maskotnya sempat menghilang di balik asap
// walau tempatnya sudah kosong atau sudah diisi teman yang lain.
export function useDepartingSeat(partner: LobbySeat | null): LobbySeat | null {
  const [previousPartner, setPreviousPartner] = useState(partner);
  const [departing, setDeparting] = useState<LobbySeat | null>(null);

  if (previousPartner?.id !== partner?.id) {
    setPreviousPartner(partner);
    if (previousPartner) setDeparting(previousPartner);
  }

  useEffect(() => {
    if (!departing) return;
    const timer = window.setTimeout(
      () => setDeparting(null),
      SEAT_LEAVE_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [departing]);

  return departing;
}
