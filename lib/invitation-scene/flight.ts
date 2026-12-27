import type { StageFraction } from "./choreography";

export type ScreenBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/** Letak benda di layar bila panggung Nusa sedang menempati `stage`. */
export function placeOnScreen(
  stage: ScreenBox,
  fraction: StageFraction,
): ScreenBox {
  return {
    left: stage.left + fraction.left * stage.width,
    top: stage.top + fraction.top * stage.height,
    width: fraction.width * stage.width,
    height: fraction.height * stage.height,
  };
}

export type FlightStart = {
  shiftX: number;
  shiftY: number;
  scaleX: number;
  scaleY: number;
};

/** Geser dan skala dari titik tengah, supaya elemen di `destination` tampak menempati `origin`. */
export function getFlightStart(
  origin: ScreenBox,
  destination: ScreenBox,
): FlightStart {
  return {
    shiftX:
      origin.left + origin.width / 2 - destination.left - destination.width / 2,
    shiftY:
      origin.top + origin.height / 2 - destination.top - destination.height / 2,
    scaleX: origin.width / destination.width,
    scaleY: origin.height / destination.height,
  };
}

export function toTransform(
  { shiftX, shiftY, scaleX, scaleY }: FlightStart,
  turnDeg = 0,
): string {
  return `translate(${shiftX}px, ${shiftY}px) rotate(${turnDeg}deg) scale(${scaleX}, ${scaleY})`;
}

export const LANDED: FlightStart = {
  shiftX: 0,
  shiftY: 0,
  scaleX: 1,
  scaleY: 1,
};

const FLIGHT_SAMPLES = 24;

/**
 * Lintasan melengkung dari letak asal ke tempat mendarat. Dicuplik rapat dari satu kurva, jadi
 * benda tidak tersendat di tengah jalan; lengkung dan miringnya kembali nol saat mendarat.
 */
export function getFlightKeyframes(
  start: FlightStart,
  { liftPx, tiltDeg }: { liftPx: number; tiltDeg: number },
): { transform: string }[] {
  return Array.from({ length: FLIGHT_SAMPLES + 1 }, (_, index) => {
    const progress = index / FLIGHT_SAMPLES;
    const remaining = 1 - smootherstep(progress);
    const arc = Math.sin(progress * Math.PI);
    return {
      transform: toTransform(
        {
          shiftX: start.shiftX * remaining,
          shiftY: start.shiftY * remaining - liftPx * arc,
          scaleX: 1 + (start.scaleX - 1) * remaining,
          scaleY: 1 + (start.scaleY - 1) * remaining,
        },
        tiltDeg * arc,
      ),
    };
  });
}

function smootherstep(progress: number): number {
  return progress ** 3 * (progress * (progress * 6 - 15) + 10);
}
