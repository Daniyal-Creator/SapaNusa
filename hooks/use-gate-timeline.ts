"use client";

import { useEffect } from "react";
import {
  GATE_MAX_WAIT_MS,
  type GatePhase,
  type GateTiming,
} from "@/lib/game/gate-transition";
import {
  failGateTransition,
  finishGateClosing,
  finishGateOpening,
} from "@/lib/gate-transition-store";

type UseGateTimelineOptions = {
  phase: GatePhase;
  timing: GateTiming;
  /** Pesan bila Room tidak kunjung siap sampai batas tunggu. */
  timeoutMessage: string;
};

// Memajukan gerbang ke tahap berikutnya begitu gerakan CSS-nya selesai. Durasi yang sama dipakai CSS,
// jadi pewaktu ini menggantikan animationend yang tidak andal saat tab disembunyikan.
export function useGateTimeline({
  phase,
  timing,
  timeoutMessage,
}: UseGateTimelineOptions) {
  useEffect(() => {
    if (phase === "idle") return;
    const timer = window.setTimeout(
      ...getPhaseStep(phase, timing, timeoutMessage),
    );
    return () => window.clearTimeout(timer);
  }, [phase, timing, timeoutMessage]);
}

function getPhaseStep(
  phase: Exclude<GatePhase, "idle">,
  timing: GateTiming,
  timeoutMessage: string,
): [() => void, number] {
  switch (phase) {
    case "closing":
      return [finishGateClosing, timing.closeMs];
    case "closed":
      return [() => failGateTransition(timeoutMessage), GATE_MAX_WAIT_MS];
    case "opening":
      // Gerbang baru selesai setelah lompatan Nusa juga selesai, bila lompatannya lebih lama.
      return [
        finishGateOpening,
        timing.openDelayMs +
          Math.max(timing.openMs, timing.jumpStartMs + timing.jumpMs),
      ];
  }
}
