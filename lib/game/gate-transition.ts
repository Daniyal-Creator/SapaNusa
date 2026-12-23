import type { LanguageCode } from "@/lib/languages";

/** Tahap Gerbang Nusantara: menutup, tertutup menunggu Room, lalu terbuka lagi. */
export type GatePhase = "idle" | "closing" | "closed" | "opening";

/** Halaman di balik gerbang: Ruang Tunggu Room baru, atau halaman Main (Arena Nusantara). */
export type GateDestination = "lobby" | "arena";

/** Arah gerbang terbuka: masuk ke Ruang Tunggu, atau kembali ke halaman Main bila Room gagal dibuat. */
export type GateOutcome = "pending" | "enter" | "return";

export type GateState = {
  phase: GatePhase;
  outcome: GateOutcome;
  languageCode: LanguageCode | null;
  destination: GateDestination;
  /** Pesan untuk pemain setelah gerbang kembali terbuka ke halaman Main. */
  errorMessage: string | null;
};

export type GateEvent =
  | {
      type: "start";
      languageCode: LanguageCode;
      destination: GateDestination;
    }
  | { type: "close-finished" }
  | { type: "destination-ready" }
  | { type: "failed"; errorMessage: string }
  | { type: "open-finished" }
  | { type: "error-dismissed" };

export const IDLE_GATE: GateState = {
  phase: "idle",
  outcome: "pending",
  languageCode: null,
  destination: "lobby",
  errorMessage: null,
};

/** Lama tiap frame lompatan Nusa: berdiri, berjongkok, melompat, melayang, mendarat, lalu berbalik. */
export const GATE_JUMP_FRAME_MS = [130, 130, 150, 170, 150, 170, 170, 230];

/** Lama tiap gerakan; total sekitar 1,7 detik di luar waktu tunggu server. */
export const GATE_TIMING = {
  closeMs: 650,
  /** Jeda singkat setelah Ruang Tunggu siap supaya pemandangannya sudah tergambar sebelum gerbang dibuka. */
  openDelayMs: 150,
  openMs: 950,
  /** Nusa baru muncul dan melompat setelah gerbang cukup terbuka (sekitar separuh jalan). */
  jumpStartMs: 450,
  /** Nusa melompat frame demi frame dari celah gerbang ke maskotnya. */
  jumpMs: GATE_JUMP_FRAME_MS.reduce((sum, ms) => sum + ms),
} as const;

/** Versi sederhana untuk preferensi reduced motion: layar hanya memudar tanpa gerbang bergeser. */
export const REDUCED_GATE_TIMING = {
  closeMs: 200,
  openDelayMs: 100,
  openMs: 250,
  jumpStartMs: 0,
  jumpMs: 0,
} as const;

export type GateTiming = {
  closeMs: number;
  openDelayMs: number;
  openMs: number;
  jumpStartMs: number;
  jumpMs: number;
};

/** Batas tunggu Room; lewat dari ini gerbang dibuka lagi supaya layar tidak tertutup selamanya. */
export const GATE_MAX_WAIT_MS = 15_000;

// Gerbang baru terbuka setelah benar-benar tertutup dan hasil pembuatan Room sudah diketahui.
function openWhenSettled(state: GateState): GateState {
  return state.phase === "closed" && state.outcome !== "pending"
    ? { ...state, phase: "opening" }
    : state;
}

function isWaitingForOutcome(state: GateState): boolean {
  return state.phase !== "idle" && state.outcome === "pending";
}

export function advanceGate(state: GateState, event: GateEvent): GateState {
  switch (event.type) {
    case "start":
      // Klik berulang selama gerbang bergerak diabaikan, jadi Room hanya dibuat sekali.
      if (state.phase !== "idle") return state;
      return {
        ...IDLE_GATE,
        phase: "closing",
        languageCode: event.languageCode,
        destination: event.destination,
      };
    case "close-finished":
      if (state.phase !== "closing") return state;
      return openWhenSettled({ ...state, phase: "closed" });
    case "destination-ready":
      if (!isWaitingForOutcome(state)) return state;
      return openWhenSettled({ ...state, outcome: "enter" });
    case "failed":
      if (!isWaitingForOutcome(state)) return state;
      return openWhenSettled({
        ...state,
        outcome: "return",
        errorMessage: event.errorMessage,
      });
    case "open-finished":
      if (state.phase !== "opening") return state;
      return {
        ...IDLE_GATE,
        errorMessage: state.outcome === "return" ? state.errorMessage : null,
      };
    case "error-dismissed":
      return state.errorMessage ? { ...state, errorMessage: null } : state;
  }
}
