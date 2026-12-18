import type { CssVariables } from "@/lib/css-variables";

type SparkleSpec = {
  id: string;
  trailX: number;
  trailY: number;
  delayMs: number;
  sizeClass: string;
};

type BurstPiece = {
  id: string;
  kind: "star" | "petal";
  burstX: number;
  burstY: number;
  rotateDeg: number;
  delayMs: number;
  toneClass: string;
};

const LEAP_SPARKLES: readonly SparkleSpec[] = [
  { id: "s1", trailX: -22, trailY: -18, delayMs: 280, sizeClass: "size-4" },
  { id: "s2", trailX: -34, trailY: 4, delayMs: 360, sizeClass: "size-3" },
  { id: "s3", trailX: -16, trailY: -32, delayMs: 440, sizeClass: "size-3.5" },
  { id: "s4", trailX: -30, trailY: -8, delayMs: 530, sizeClass: "size-4" },
  { id: "s5", trailX: -20, trailY: 14, delayMs: 620, sizeClass: "size-2.5" },
];

const LANDING_PIECES: readonly BurstPiece[] = [
  {
    id: "p1",
    kind: "star",
    burstX: -66,
    burstY: -78,
    rotateDeg: -160,
    delayMs: 0,
    toneClass: "text-gold",
  },
  {
    id: "p2",
    kind: "petal",
    burstX: -42,
    burstY: -98,
    rotateDeg: -110,
    delayMs: 40,
    toneClass: "bg-gold-light",
  },
  {
    id: "p3",
    kind: "star",
    burstX: -12,
    burstY: -112,
    rotateDeg: 90,
    delayMs: 20,
    toneClass: "text-gold",
  },
  {
    id: "p4",
    kind: "petal",
    burstX: 20,
    burstY: -108,
    rotateDeg: 130,
    delayMs: 60,
    toneClass: "bg-primary",
  },
  {
    id: "p5",
    kind: "star",
    burstX: 54,
    burstY: -86,
    rotateDeg: 170,
    delayMs: 30,
    toneClass: "text-gold",
  },
  {
    id: "p6",
    kind: "petal",
    burstX: 74,
    burstY: -56,
    rotateDeg: 210,
    delayMs: 80,
    toneClass: "bg-paddy",
  },
  {
    id: "p7",
    kind: "petal",
    burstX: -76,
    burstY: -42,
    rotateDeg: -200,
    delayMs: 70,
    toneClass: "bg-accent-brown",
  },
  {
    id: "p8",
    kind: "star",
    burstX: 44,
    burstY: -36,
    rotateDeg: 140,
    delayMs: 110,
    toneClass: "text-gold-light",
  },
  {
    id: "p9",
    kind: "petal",
    burstX: -32,
    burstY: -52,
    rotateDeg: -145,
    delayMs: 95,
    toneClass: "bg-gold",
  },
  {
    id: "p10",
    kind: "star",
    burstX: 8,
    burstY: -72,
    rotateDeg: 115,
    delayMs: 120,
    toneClass: "text-gold",
  },
];

/** Jejak kilau bintang emas halus yang mengikuti lompatan Nusa membuka unit baru (khusus desktop). */
export function UnitLeapTrail() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden lg:block"
    >
      {LEAP_SPARKLES.map((sparkle) => (
        <SparkleStar
          key={sparkle.id}
          className={`motion-safe:animate-unit-sparkle-trail absolute top-1/2 left-1/2 text-gold ${sparkle.sizeClass}`}
          style={{
            "--trail-x": `${sparkle.trailX}px`,
            "--trail-y": `${sparkle.trailY}px`,
            animationDelay: `${sparkle.delayMs}ms`,
          }}
        />
      ))}
    </span>
  );
}

/** Letupan bintang & konfeti palet hangat SapaNusa saat Nusa mendarat di unit baru (khusus desktop). */
export function UnitLandingCelebration() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-4 left-1/2 hidden -translate-x-1/2 lg:block"
    >
      <span className="motion-safe:animate-ring absolute -top-6 -left-8 size-16 rounded-full border-2 border-gold/70 bg-gold-light/25" />
      {LANDING_PIECES.map((piece) => {
        const style: CssVariables = {
          "--burst-x": `${piece.burstX}px`,
          "--burst-y": `${piece.burstY}px`,
          "--burst-rot": `${piece.rotateDeg}deg`,
          animationDelay: `${piece.delayMs}ms`,
        };

        if (piece.kind === "star") {
          return (
            <SparkleStar
              key={piece.id}
              className={`motion-safe:animate-unit-confetti-burst absolute size-4 ${piece.toneClass}`}
              style={style}
            />
          );
        }

        return (
          <span
            key={piece.id}
            className={`motion-safe:animate-unit-confetti-burst absolute h-2.5 w-1.5 rounded-full ${piece.toneClass}`}
            style={style}
          />
        );
      })}
    </span>
  );
}

function SparkleStar({
  className,
  style,
}: {
  className: string;
  style?: CssVariables;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      style={style}
    >
      <path d="M10 1 L12.3 7.7 L19 10 L12.3 12.3 L10 19 L7.7 12.3 L1 10 L7.7 7.7 Z" />
    </svg>
  );
}
