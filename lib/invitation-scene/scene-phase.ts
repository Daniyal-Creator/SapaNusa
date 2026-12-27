// Alur adegan membuka undangan. Nusa membuka amplop sambil undangan diperiksa di server, lalu
// ceritanya bercabang mengikuti hasil pemeriksaan itu.

/** Hasil pemeriksaan undangan di server; "pending" selama jawabannya belum datang. */
export type InvitationVerdict = "pending" | "valid" | "invalid";

export type ScenePhase =
  /** Gambar Nusa masih dimuat; layar hanya berisi logo dan latar. */
  | "preparing"
  /** Nusa muncul, membuka segel, lalu mengintip isi amplop. */
  | "opening"
  /** Amplop sudah terbuka; Nusa terus mengintip sampai hasil pemeriksaan datang. */
  | "peeking"
  /** Undangan ada: Nusa senang dan menarik suratnya. */
  | "reading"
  /** Surat terbang ke tengah layar, terbuka, dan Nusa bergeser ke sampingnya. */
  | "letter"
  /** Undangan tidak ada: Nusa membalik dan mengocok amplop. */
  | "searching"
  /** Nusa menatap pengguna dengan bingung, disusul pesan undangan tidak ditemukan. */
  | "empty";

/** Fase yang berakhir sendiri setelah sekian lama; fase lain menunggu kejadian dari luar. */
export const PHASE_DURATIONS_MS: Partial<Record<ScenePhase, number>> = {
  opening: 1500,
  reading: 1200,
  searching: 2800,
  // Setelah ini adegan dianggap selesai dan tidak diputar lagi, misalnya saat pengguna kembali ke halaman ini.
  letter: 4500,
  empty: 4500,
};

export type SceneState = {
  phase: ScenePhase;
  verdict: InvitationVerdict;
  /**
   * Langsung tampilkan sikap akhir: adegannya sudah selesai atau dilewati, pengguna memilih gerakan
   * minimal, atau gambar Nusa gagal dimuat.
   */
  isSettled: boolean;
};

export type SceneEvent =
  | { type: "art-ready" }
  | { type: "phase-ended" }
  | { type: "verdict-received"; isValid: boolean }
  | { type: "skipped" };

export const INITIAL_SCENE_STATE: SceneState = {
  phase: "preparing",
  verdict: "pending",
  isSettled: false,
};

const FINAL_PHASES: ReadonlySet<ScenePhase> = new Set(["letter", "empty"]);

export function isFinalPhase(phase: ScenePhase): boolean {
  return FINAL_PHASES.has(phase);
}

export function advanceScene(state: SceneState, event: SceneEvent): SceneState {
  switch (event.type) {
    case "art-ready":
      return state.phase === "preparing"
        ? { ...state, phase: "opening" }
        : state;
    case "phase-ended":
      return endPhase(state);
    case "verdict-received":
      return followVerdict({
        ...state,
        verdict: event.isValid ? "valid" : "invalid",
      });
    case "skipped":
      return isFinalPhase(state.phase)
        ? state
        : followVerdict({ ...state, phase: "peeking", isSettled: true });
  }
}

function endPhase(state: SceneState): SceneState {
  switch (state.phase) {
    case "opening":
      return followVerdict({ ...state, phase: "peeking" });
    case "reading":
      return { ...state, phase: "letter" };
    case "searching":
      return { ...state, phase: "empty" };
    case "letter":
    case "empty":
      return { ...state, isSettled: true };
    default:
      return state;
  }
}

// Cerita hanya bercabang saat Nusa sedang mengintip; hasil yang datang lebih cepat disimpan dulu.
function followVerdict(state: SceneState): SceneState {
  if (state.phase !== "peeking" || state.verdict === "pending") return state;
  if (state.verdict === "valid") {
    return { ...state, phase: state.isSettled ? "letter" : "reading" };
  }
  return { ...state, phase: state.isSettled ? "empty" : "searching" };
}
