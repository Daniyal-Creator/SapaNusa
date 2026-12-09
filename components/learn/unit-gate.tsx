import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus } from "@/lib/learning-path";
import type { GatePhase } from "./path-geometry";

const GATE_DOOR_OPEN_TRANSFORM = "scaleX(0.22)";
const LEFT_HINGE_ORIGIN = "52px 72px";
const RIGHT_HINGE_ORIGIN = "96px 72px";

const GATE_PHASE_CLASSES: Record<GatePhase, string> = {
  closed: "opacity-75 saturate-[0.55]",
  opening: "opacity-100 drop-shadow-[0_8px_18px_rgb(253_177_44/0.48)]",
  open: "opacity-100 drop-shadow-[0_6px_14px_rgb(253_177_44/0.32)]",
};

const GATE_COMPLETED_CLASS =
  "opacity-100 drop-shadow-[0_4px_10px_rgb(110_50_5/0.16)]";

const GATE_NAMES: Record<LanguageCode, string> = {
  jv: "Gapura Tes Unit Jawa",
  su: "Gapura Tes Unit Sunda",
};

type UnitGateProps = {
  languageCode: LanguageCode;
  status: LessonStatus;
  phase?: GatePhase;
  className?: string;
};

export function UnitGate({
  languageCode,
  status,
  phase,
  className = "",
}: UnitGateProps) {
  const effectivePhase: GatePhase =
    phase ?? (status === "locked" ? "closed" : "open");
  const isCompleted = status === "completed" && effectivePhase === "open";
  const visualClass = isCompleted
    ? GATE_COMPLETED_CLASS
    : GATE_PHASE_CLASSES[effectivePhase];

  return (
    <div
      title={GATE_NAMES[languageCode]}
      aria-hidden="true"
      className={`transition-[opacity,filter] duration-500 ease-standard ${visualClass} ${className}`}
    >
      <svg viewBox="0 0 148 104" className="h-auto w-full overflow-visible">
        <ellipse
          cx="74"
          cy="93"
          rx="58"
          ry="7"
          className="fill-surface-strong/85"
        />

        {languageCode === "jv" ? (
          <JavaGateArt
            phase={effectivePhase}
            isCompleted={status === "completed"}
          />
        ) : (
          <SundaGateArt
            phase={effectivePhase}
            isCompleted={status === "completed"}
          />
        )}

        {(effectivePhase === "opening" || isCompleted) && (
          <GateSparkles isOpening={effectivePhase === "opening"} />
        )}
      </svg>
    </div>
  );
}

type GateArtProps = {
  phase: GatePhase;
  isCompleted: boolean;
};

function GateSparkles({ isOpening }: { isOpening: boolean }) {
  return (
    <g
      style={{ transformOrigin: "74px 44px" }}
      className={`fill-gold ${isOpening ? "motion-safe:animate-gate-sparkle" : ""}`}
    >
      <path d="M18 28 L20 22 L22 28 L28 30 L22 32 L20 38 L18 32 L12 30 Z" />
      <path d="M126 24 L128 19 L130 24 L135 26 L130 28 L128 33 L126 28 L121 26 Z" />
      {isOpening && (
        <>
          <path d="M74 2 L75.5 -3 L77 2 L82 3.5 L77 5 L75.5 10 L74 5 L69 3.5 Z" />
          <circle cx="38" cy="14" r="2.5" className="fill-gold-light" />
          <circle cx="110" cy="14" r="2.5" className="fill-gold-light" />
        </>
      )}
    </g>
  );
}

function GateHalo({ phase, isCompleted }: GateArtProps) {
  if (phase === "closed" || isCompleted) return null;

  return (
    <circle
      cx="74"
      cy="56"
      r="42"
      stroke="none"
      style={{ transformOrigin: "74px 56px" }}
      className={`fill-gold-light/40 ${phase === "opening" ? "motion-safe:animate-gate-glow" : ""}`}
    />
  );
}

function GateDoorLeaf({
  pathData,
  hingeOrigin,
  phase,
}: {
  pathData: string;
  hingeOrigin: string;
  phase: GatePhase;
}) {
  const isOpening = phase === "opening";
  const style =
    phase === "open"
      ? { transformOrigin: hingeOrigin, transform: GATE_DOOR_OPEN_TRANSFORM }
      : { transformOrigin: hingeOrigin };

  return (
    <path
      d={pathData}
      style={style}
      className={`${phase === "closed" ? "fill-primary" : "fill-accent-brown"} stroke-heading ${isOpening ? "motion-safe:animate-gate-door-open" : ""}`}
    />
  );
}

function GateArchway({ phase, isCompleted }: GateArtProps) {
  const isOpening = phase === "opening";

  return (
    <g>
      {phase !== "closed" && (
        <path
          d="M52 90 V54 Q74 42 96 54 V90 Z"
          stroke="none"
          style={{ transformOrigin: "74px 70px" }}
          className={`${isCompleted ? "fill-highlight/45" : "fill-gold-light/75"} ${isOpening ? "motion-safe:animate-gate-glow" : ""}`}
        />
      )}

      <GateDoorLeaf
        pathData="M52 90 V54 Q63 48 74 48 V90 Z"
        hingeOrigin={LEFT_HINGE_ORIGIN}
        phase={phase}
      />
      <GateDoorLeaf
        pathData="M96 90 V54 Q85 48 74 48 V90 Z"
        hingeOrigin={RIGHT_HINGE_ORIGIN}
        phase={phase}
      />

      {phase !== "open" && (
        <g
          style={{ transformOrigin: "74px 68px" }}
          className={isOpening ? "motion-safe:animate-gate-lock-unlock" : ""}
        >
          <line
            x1="54"
            y1="68"
            x2="94"
            y2="68"
            strokeWidth="2.5"
            className="stroke-border-deco"
          />
          <circle cx="74" cy="68" r="5" className="fill-gold stroke-heading" />
        </g>
      )}
    </g>
  );
}

function JavaGateArt({ phase, isCompleted }: GateArtProps) {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <GateHalo phase={phase} isCompleted={isCompleted} />
      <GateArchway phase={phase} isCompleted={isCompleted} />

      <rect
        x="26"
        y="54"
        width="26"
        height="36"
        rx="2"
        className="fill-map-mid"
      />
      <rect
        x="96"
        y="54"
        width="26"
        height="36"
        rx="2"
        className="fill-map-mid"
      />
      <rect
        x="20"
        y="84"
        width="34"
        height="8"
        rx="2"
        className="fill-accent-brown"
      />
      <rect
        x="94"
        y="84"
        width="34"
        height="8"
        rx="2"
        className="fill-accent-brown"
      />

      <path d="M20 54 L34 42 H114 L128 54 Z" className="fill-border-deco" />
      <path d="M34 42 L46 30 H102 L114 42 Z" className="fill-accent-brown" />
      <path d="M48 30 L58 18 H90 L100 30 Z" className="fill-primary" />
      <path d="M64 18 L74 6 L84 18 Z" className="fill-gold" />
      <rect x="64" y="34" width="20" height="8" rx="2" className="fill-gold" />
    </g>
  );
}

function SundaGateArt({ phase, isCompleted }: GateArtProps) {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <GateHalo phase={phase} isCompleted={isCompleted} />
      <GateArchway phase={phase} isCompleted={isCompleted} />

      <rect
        x="28"
        y="50"
        width="24"
        height="40"
        rx="2"
        className="fill-surface"
      />
      <rect
        x="96"
        y="50"
        width="24"
        height="40"
        rx="2"
        className="fill-surface"
      />
      <rect
        x="22"
        y="84"
        width="32"
        height="8"
        rx="2"
        className="fill-primary"
      />
      <rect
        x="94"
        y="84"
        width="32"
        height="8"
        rx="2"
        className="fill-primary"
      />

      <path
        d="M16 56 C10 56 10 46 20 46 C22 40 32 40 34 48 H28"
        className="fill-highlight stroke-border-deco"
      />
      <path
        d="M132 56 C138 56 138 46 128 46 C126 40 116 40 114 48 H120"
        className="fill-highlight stroke-border-deco"
      />

      <path
        d="M14 52 L42 36 L74 22 L106 36 L134 52 L102 48 L74 36 L46 48 Z"
        className="fill-accent-brown"
      />
      <path d="M40 40 L74 22 L108 40 Z" className="fill-primary" />
      <path
        d="M74 6 C68 12 68 18 74 24 C80 18 80 12 74 6 Z"
        className="fill-gold"
      />
    </g>
  );
}
