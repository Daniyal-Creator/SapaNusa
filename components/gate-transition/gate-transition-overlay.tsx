"use client";

import type { CSSProperties } from "react";
import { useGateTransition } from "@/hooks/use-gate-transition";
import { useGateTimeline } from "@/hooks/use-gate-timeline";
import { useLocalHour } from "@/hooks/use-local-hour";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  GATE_TIMING,
  REDUCED_GATE_TIMING,
  type GateState,
  type GateTiming,
} from "@/lib/game/gate-transition";
import { getTimeOfDay } from "@/lib/game/time-of-day";
import { GATE_ASSETS } from "@/lib/gate-assets";
import { UI_TEXT } from "@/lib/ui-text";
import { GateJumper } from "./gate-jumper";
import styles from "./gate-transition.module.css";

const text = UI_TEXT.gateTransition;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const GATE_ART_STYLE = {
  "--gate-left-art": `url(${GATE_ASSETS.leftDoor})`,
  "--gate-right-art": `url(${GATE_ASSETS.rightDoor})`,
} as CSSProperties;

// Dipasang sekali di root layout supaya gerbang tetap menutup layar saat halaman Main
// diganti halaman Ruang Tunggu. Gerbang terbuka memperlihatkan Ruang Tunggu yang asli di baliknya.
export function GateTransitionOverlay() {
  const gate = useGateTransition();
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const timing = isReducedMotion ? REDUCED_GATE_TIMING : GATE_TIMING;
  // Gerbang perlahan diwarnai cahaya jam pemain saat ini, sama dengan pemandangan Ruang Tunggu,
  // supaya perpindahan dari halaman Main yang krem ke pemandangan pagi, senja, atau malam tidak terasa melompat.
  const hour = useLocalHour();
  const timeOfDay = hour === null ? undefined : getTimeOfDay(hour);
  useGateTimeline({
    phase: gate.phase,
    timing,
    timeoutMessage: text.timeout,
  });

  if (gate.phase === "idle") return null;

  const timingStyle = {
    "--gate-close-ms": `${timing.closeMs}ms`,
    "--gate-open-delay-ms": `${timing.openDelayMs}ms`,
    "--gate-open-ms": `${timing.openMs}ms`,
  } as CSSProperties;

  return (
    <div
      className={styles.overlay}
      data-phase={gate.phase}
      data-outcome={gate.outcome}
      data-destination={gate.destination}
      data-time={timeOfDay}
      style={timingStyle}
    >
      <p role="status" className="sr-only">
        {gate.outcome === "return" ? text.returning : text.entering}
      </p>
      {isReducedMotion ? (
        <div aria-hidden="true" className={styles.veil} />
      ) : (
        <GateDoors gate={gate} timing={timing} />
      )}
    </div>
  );
}

function GateDoors({ gate, timing }: { gate: GateState; timing: GateTiming }) {
  // Nusa hanya melompat masuk saat gerbang terbuka ke Ruang Tunggu, tempat maskotnya menunggu.
  const isEnteringLobby =
    gate.phase === "opening" &&
    gate.outcome === "enter" &&
    gate.destination === "lobby";

  return (
    <div aria-hidden="true" className={styles.stage} style={GATE_ART_STYLE}>
      <div className={styles.dim} />
      <div className={`${styles.door} ${styles.leftDoor}`}>
        <span className={styles.sky}>
          <span className={styles.stars} />
          <span className={styles.celestial} />
          <span className={styles.cloud} />
        </span>
        <span className={styles.gateArt} />
        <span className={styles.timeTint} />
        <span className={styles.edgeGlow} />
      </div>
      <div className={`${styles.door} ${styles.rightDoor}`}>
        <span className={styles.sky}>
          <span className={styles.stars} />
          <span className={styles.cloud} />
        </span>
        <span className={styles.gateArt} />
        <span className={styles.timeTint} />
        <span className={styles.edgeGlow} />
      </div>
      {isEnteringLobby && gate.languageCode && (
        <GateJumper
          languageCode={gate.languageCode}
          delayMs={timing.openDelayMs + timing.jumpStartMs}
        />
      )}
    </div>
  );
}
