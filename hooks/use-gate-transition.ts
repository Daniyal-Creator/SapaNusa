"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getGateSnapshot,
  getIdleGateSnapshot,
  markGateDestinationReady,
  subscribeToGate,
} from "@/lib/gate-transition-store";

export function useGateTransition() {
  return useSyncExternalStore(
    subscribeToGate,
    getGateSnapshot,
    getIdleGateSnapshot,
  );
}

/** Keadaan isi Ruang Tunggu: disembunyikan di balik gerbang, sedang muncul bertahap, atau tampil biasa. */
export type GateEntrance = "waiting" | "entering" | "shown";

// Ruang Tunggu memberi tahu gerbang bahwa ia sudah siap, lalu menahan isinya sampai gerbang keluar layar.
// Masuk tanpa gerbang (misalnya lewat link teman) langsung tampil seperti biasa.
export function useGateEntrance(): GateEntrance {
  const gate = useGateTransition();
  const [isThroughGate] = useState(() => getGateSnapshot().phase !== "idle");

  useEffect(markGateDestinationReady, []);

  if (!isThroughGate) return "shown";
  return gate.phase === "idle" ? "entering" : "waiting";
}
