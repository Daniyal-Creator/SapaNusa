"use client";

import { type RefObject, useLayoutEffect } from "react";
import { getHandoffPlacement } from "@/lib/invitation-scene/choreography";
import {
  getFlightKeyframes,
  getFlightStart,
  LANDED,
  placeOnScreen,
  type ScreenBox,
  toTransform,
} from "@/lib/invitation-scene/flight";
import {
  isFinalPhase,
  type ScenePhase,
} from "@/lib/invitation-scene/scene-phase";

// Surat terlipat hanya setinggi sepertiga tengah kertas; lihat .sheet di invitation-letter.module.css.
const FOLD_COUNT = 3;
const LETTER_FLIGHT_MS = 600;
const LETTER_LIFT_PX = 46;
const LETTER_TILT_DEG = -4;

const ENVELOPE_FLIGHT_MS = 900;
const ENVELOPE_TILT_DEG = 7;

// Nusa baru bergeser ke samping setelah surat terbuka penuh.
const ACTOR_ASIDE: KeyframeAnimationOptions = {
  delay: 1100,
  duration: 750,
  easing: "cubic-bezier(0.3, 1.25, 0.5, 1)",
  fill: "backwards",
};
const ACTOR_MAKES_ROOM: KeyframeAnimationOptions = {
  duration: 600,
  easing: "cubic-bezier(0.3, 1.2, 0.5, 1)",
  fill: "backwards",
};

export type SceneFlightRefs = {
  actorRef: RefObject<HTMLElement | null>;
  letterRef: RefObject<HTMLElement | null>;
  envelopeRef: RefObject<HTMLElement | null>;
  /** Letak Nusa di layar tepat sebelum tata letak berganti; null bila animasinya dilewati. */
  actorDepartureRef: RefObject<ScreenBox | null>;
};

/**
 * Menyambung gerakan canvas ke elemen halaman: begitu tata letak berganti, surat, amplop, dan Nusa
 * mulai dari letak terakhirnya di layar lalu bergerak ke tempat barunya.
 */
export function useSceneFlights(
  phase: ScenePhase,
  { actorRef, letterRef, envelopeRef, actorDepartureRef }: SceneFlightRefs,
) {
  useLayoutEffect(() => {
    const departure = actorDepartureRef.current;
    if (!departure || !actorRef.current || !isFinalPhase(phase)) return;
    // Dipakai sekali saja, supaya penerbangan tidak terulang saat pengguna kembali ke halaman ini.
    actorDepartureRef.current = null;

    if (phase === "empty") {
      const flight = flyActor(actorRef.current, departure, ACTOR_MAKES_ROOM);
      return () => flight.cancel();
    }
    if (!letterRef.current || !envelopeRef.current) return;

    const handoff = getHandoffPlacement();
    const flights = [
      flyActor(actorRef.current, departure, ACTOR_ASIDE),
      flyLetter(letterRef.current, placeOnScreen(departure, handoff.letter)),
      flyEnvelope(
        envelopeRef.current,
        placeOnScreen(departure, handoff.envelope),
      ),
    ];
    return () => flights.forEach((flight) => flight.cancel());
  }, [phase, actorRef, letterRef, envelopeRef, actorDepartureRef]);
}

function flyActor(
  element: HTMLElement,
  origin: ScreenBox,
  options: KeyframeAnimationOptions,
) {
  const start = getFlightStart(origin, element.getBoundingClientRect());
  return element.animate(
    [{ transform: toTransform(start) }, { transform: toTransform(LANDED) }],
    options,
  );
}

function flyLetter(element: HTMLElement, origin: ScreenBox) {
  const sheet = element.getBoundingClientRect();
  const foldedHeight = sheet.height / FOLD_COUNT;
  const start = getFlightStart(origin, {
    left: sheet.left,
    top: sheet.top + foldedHeight,
    width: sheet.width,
    height: foldedHeight,
  });
  return element.animate(
    getFlightKeyframes(start, {
      liftPx: LETTER_LIFT_PX,
      tiltDeg: LETTER_TILT_DEG,
    }),
    { duration: LETTER_FLIGHT_MS, fill: "backwards" },
  );
}

function flyEnvelope(element: HTMLElement, origin: ScreenBox) {
  const start = getFlightStart(origin, element.getBoundingClientRect());
  return element.animate(
    getFlightKeyframes(start, { liftPx: 0, tiltDeg: ENVELOPE_TILT_DEG }),
    { duration: ENVELOPE_FLIGHT_MS, fill: "backwards" },
  );
}
