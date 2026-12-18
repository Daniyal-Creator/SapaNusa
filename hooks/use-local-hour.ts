"use client";

import { useSyncExternalStore } from "react";

const HOUR_CHECK_INTERVAL_MS = 60_000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, HOUR_CHECK_INTERVAL_MS);
  return () => window.clearInterval(timer);
}

function readHour() {
  return new Date().getHours();
}

function readServerHour() {
  return null;
}

// Jam di perangkat pemain, diperbarui tiap menit. Null saat dirender di server karena zona waktu pemain
// belum diketahui.
export function useLocalHour(): number | null {
  return useSyncExternalStore(subscribe, readHour, readServerHour);
}
