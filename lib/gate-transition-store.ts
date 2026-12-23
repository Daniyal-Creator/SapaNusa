import {
  advanceGate,
  IDLE_GATE,
  type GateDestination,
  type GateEvent,
  type GateState,
} from "@/lib/game/gate-transition";
import type { LanguageCode } from "@/lib/languages";

// Disimpan di luar React karena gerbang harus tetap tampil saat halaman Main diganti halaman Ruang Tunggu.
let gateState: GateState = IDLE_GATE;
const listeners = new Set<() => void>();

function dispatchGateEvent(event: GateEvent) {
  const nextState = advanceGate(gateState, event);
  if (nextState === gateState) return;
  gateState = nextState;
  listeners.forEach((listener) => listener());
}

export function subscribeToGate(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getGateSnapshot() {
  return gateState;
}

export function getIdleGateSnapshot() {
  return IDLE_GATE;
}

/** Mulai menutup gerbang; false bila gerbang sedang dipakai sehingga klik ini harus diabaikan. */
export function startGateTransition(
  languageCode: LanguageCode,
  destination: GateDestination,
): boolean {
  if (gateState.phase !== "idle") return false;
  dispatchGateEvent({ type: "start", languageCode, destination });
  return true;
}

/**
 * Selesai begitu gerbang rapat (atau sudah lewat tahap menutup). Navigasi ditunda sampai saat ini,
 * supaya halaman tujuan dan loading-nya tidak sempat terlihat dari celah gerbang yang masih bergerak.
 */
export function waitForGateClosed(): Promise<void> {
  return new Promise((resolve) => {
    let unsubscribe = () => {};
    function resolveWhenClosed() {
      if (gateState.phase === "closing") return;
      unsubscribe();
      resolve();
    }
    unsubscribe = subscribeToGate(resolveWhenClosed);
    resolveWhenClosed();
  });
}

export function finishGateClosing() {
  dispatchGateEvent({ type: "close-finished" });
}

export function markGateDestinationReady() {
  dispatchGateEvent({ type: "destination-ready" });
}

export function failGateTransition(errorMessage: string) {
  dispatchGateEvent({ type: "failed", errorMessage });
}

export function finishGateOpening() {
  dispatchGateEvent({ type: "open-finished" });
}

export function dismissGateError() {
  dispatchGateEvent({ type: "error-dismissed" });
}
