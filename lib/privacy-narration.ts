/** Lama Nusa menjelaskan satu bagian sebelum lanjut sendiri ke bagian berikutnya. */
export const SECTION_DURATION_MS = 20_000;
export const NARRATION_TICK_MS = 250;

export type PrivacyNarration = {
  sectionIndex: number;
  /** Waktu yang sudah berjalan di bagian ini; ikut berhenti saat dijeda. */
  elapsedMs: number;
  isPaused: boolean;
};

export type PrivacyNarrationAction =
  | { kind: "ticked" }
  | { kind: "advanced" }
  | { kind: "went-back" }
  | { kind: "pause-toggled" }
  | { kind: "paused" }
  | { kind: "restarted" };

export const INITIAL_NARRATION: PrivacyNarration = {
  sectionIndex: 0,
  elapsedMs: 0,
  isPaused: false,
};

export function isLastSection(
  { sectionIndex }: PrivacyNarration,
  sectionCount: number,
): boolean {
  return sectionIndex >= sectionCount - 1;
}

/** Selesai berarti waktu bagian terakhir habis; Nusa berhenti dan tidak mengulang sendiri. */
export function isNarrationFinished(
  narration: PrivacyNarration,
  sectionCount: number,
): boolean {
  return (
    isLastSection(narration, sectionCount) &&
    narration.elapsedMs >= SECTION_DURATION_MS
  );
}

export function reducePrivacyNarration(
  narration: PrivacyNarration,
  action: PrivacyNarrationAction,
  sectionCount: number,
): PrivacyNarration {
  switch (action.kind) {
    case "ticked":
      return tick(narration, sectionCount);
    case "advanced":
      return goToSection(narration, narration.sectionIndex + 1, sectionCount);
    case "went-back":
      return goToSection(narration, narration.sectionIndex - 1, sectionCount);
    case "pause-toggled":
      return { ...narration, isPaused: !narration.isPaused };
    case "paused":
      return { ...narration, isPaused: true };
    case "restarted":
      return INITIAL_NARRATION;
  }
}

function tick(
  narration: PrivacyNarration,
  sectionCount: number,
): PrivacyNarration {
  if (narration.isPaused || isNarrationFinished(narration, sectionCount)) {
    return narration;
  }
  const elapsedMs = narration.elapsedMs + NARRATION_TICK_MS;
  const isTimeUp = elapsedMs >= SECTION_DURATION_MS;
  if (isTimeUp && !isLastSection(narration, sectionCount)) {
    return goToSection(narration, narration.sectionIndex + 1, sectionCount);
  }
  return { ...narration, elapsedMs };
}

function goToSection(
  narration: PrivacyNarration,
  sectionIndex: number,
  sectionCount: number,
): PrivacyNarration {
  if (sectionIndex < 0 || sectionIndex >= sectionCount) return narration;
  return { ...narration, sectionIndex, elapsedMs: 0 };
}
