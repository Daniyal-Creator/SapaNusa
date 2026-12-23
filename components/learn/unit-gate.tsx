import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus } from "@/lib/learning-path";
import { IsoBlock, IsoFace, type Tone } from "./landmarks/isometric";
import { GoldFinial, Niche } from "./landmarks/landmark-details";
import styles from "./landmarks/landmarks.module.css";
import { CrossedHorns } from "./landmarks/sunda-landmarks";
import type { GatePhase } from "./path-geometry";

const GATE_WIDTH = 84;
const GATE_DEPTH = 18;
const PILLAR_WIDTH = 20;
const PILLAR_HEIGHT = 40;
const LINTEL_HEIGHT = 6;
const ROOF_Z = PILLAR_HEIGHT + LINTEL_HEIGHT;
const OPENING_WIDTH = GATE_WIDTH - PILLAR_WIDTH * 2;
const FAR_PILLAR_U = GATE_WIDTH - PILLAR_WIDTH;
const DOOR_V = 6;
const DOOR_WIDTH = OPENING_WIDTH / 2;
const OPENING_CENTER = `${DOOR_WIDTH}px ${-PILLAR_HEIGHT / 2}px`;

const GATE_DOOR_OPEN_TRANSFORM = "scaleX(0.22)";
// Sudut depan gapura di dalam viewBox, dipilih agar ambang pintunya jatuh tepat di atas jalan. Gambarnya
// dicerminkan supaya lubang gapura searah dengan jalan yang menurun ke kanan.
const GATE_PLACEMENT = "translate(41 108) scale(-1 1)";

// Karena dicerminkan, `left` menjadi muka gapura yang agak teduh dan `right` menjadi sisi yang terkena cahaya.
const GATE_TONES = {
  brick: {
    top: "fill-gold-light",
    left: "fill-map-mid",
    right: "fill-border-deco",
  },
  stone: {
    top: "fill-surface-strong",
    left: "fill-border-deco",
    right: "fill-gold-light",
  },
  wood: {
    top: "fill-bronze",
    left: "fill-primary",
    right: "fill-accent-brown",
  },
  wall: {
    top: "fill-card",
    left: "fill-surface",
    right: "fill-card",
  },
  gold: {
    top: "fill-gold-light",
    left: "fill-gold",
    right: "fill-gold-light",
  },
} as const satisfies Record<string, Tone>;

const GATE_PHASE_CLASSES: Record<GatePhase, string> = {
  closed: `opacity-75 saturate-[0.55] ${styles.still}`,
  opening: "opacity-100 drop-shadow-[0_8px_18px_rgb(253_177_44/0.48)]",
  open: "opacity-100 drop-shadow-[0_6px_14px_rgb(253_177_44/0.32)]",
};

const GATE_COMPLETED_CLASS =
  "opacity-100 drop-shadow-[0_4px_10px_rgb(110_50_5/0.16)]";

const GATE_NAMES: Record<LanguageCode, string> = {
  jv: "Gapura Tes Unit Jawa",
  su: "Gapura Tes Unit Sunda",
};

const PILLAR_TONES: Record<LanguageCode, Tone> = {
  jv: GATE_TONES.brick,
  su: GATE_TONES.wall,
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
  const pillarTone = PILLAR_TONES[languageCode];

  return (
    <div
      title={GATE_NAMES[languageCode]}
      aria-hidden="true"
      className={`transition-[opacity,filter] duration-500 ease-standard ${styles.scene} ${visualClass} ${className}`}
    >
      <svg viewBox="0 0 148 104" className="h-auto w-full overflow-visible">
        <g transform={GATE_PLACEMENT}>
          <GatePillar u={FAR_PILLAR_U} tone={pillarTone} />
          <GateArchway
            phase={effectivePhase}
            isCompleted={status === "completed"}
          />
          <GatePillar u={0} tone={pillarTone} />
          <IsoBlock
            z={PILLAR_HEIGHT}
            width={GATE_WIDTH}
            depth={GATE_DEPTH}
            height={LINTEL_HEIGHT}
            tone={GATE_TONES.stone}
          />
          <GateEmblem />
          {languageCode === "jv" ? <JavaGateRoof /> : <SundaGateRoof />}
        </g>

        {(effectivePhase === "opening" || isCompleted) && (
          <GateSparkles isOpening={effectivePhase === "opening"} />
        )}
      </svg>
    </div>
  );
}

function GateSparkles({ isOpening }: { isOpening: boolean }) {
  return (
    <g
      style={{ transformOrigin: "74px 44px" }}
      className={`fill-gold ${isOpening ? "motion-safe:animate-gate-sparkle" : ""}`}
    >
      <path
        d="M20 28L22 22L24 28L30 30L24 32L22 38L20 32L14 30Z"
        className={styles.twinkle}
      />
      <path
        d="M138 10L140 5L142 10L147 12L142 14L140 19L138 14L133 12Z"
        className={styles.twinkle}
      />
      {isOpening && (
        <>
          <path d="M74 -8L75.5 -13L77 -8L82 -6.5L77 -5L75.5 0L74 -5L69 -6.5Z" />
          <circle cx="38" cy="6" r="2.5" className="fill-gold-light" />
          <circle cx="112" cy="14" r="2.5" className="fill-gold-light" />
        </>
      )}
    </g>
  );
}

/** Tiang gapura bertingkat: kaki batu, badan dengan ceruk, dan pelipit di bawah balok. */
function GatePillar({ u, tone }: { u: number; tone: Tone }) {
  return (
    <>
      <IsoBlock
        u={u - 2}
        v={-2}
        width={PILLAR_WIDTH + 4}
        depth={GATE_DEPTH + 4}
        height={5}
        insetU={0.6}
        insetV={0.6}
        tone={GATE_TONES.wood}
      />
      <IsoBlock
        u={u}
        z={5}
        width={PILLAR_WIDTH}
        depth={GATE_DEPTH}
        height={PILLAR_HEIGHT - 9}
        tone={tone}
        courses={3}
      />
      <Niche
        side="left"
        at={{ u: u + PILLAR_WIDTH / 2 + 3.5, v: 0, z: 11 }}
        width={7}
        height={14}
      />
      <IsoBlock
        u={u - 1}
        v={-1}
        z={PILLAR_HEIGHT - 4}
        width={PILLAR_WIDTH + 2}
        depth={GATE_DEPTH + 2}
        height={4}
        tone={GATE_TONES.stone}
      />
    </>
  );
}

type GateArchwayProps = {
  phase: GatePhase;
  isCompleted: boolean;
};

/** Lubang gapura digambar pada bidang yang searah muka tiang, jadi daun pintu dan cahayanya ikut miring. */
function GateArchway({ phase, isCompleted }: GateArchwayProps) {
  const isOpening = phase === "opening";

  return (
    <IsoFace side="left" origin={{ u: FAR_PILLAR_U, v: DOOR_V, z: 0 }}>
      {phase !== "closed" && (
        <rect
          y={-PILLAR_HEIGHT}
          width={OPENING_WIDTH}
          height={PILLAR_HEIGHT}
          style={{ transformOrigin: OPENING_CENTER }}
          className={`${isCompleted ? "fill-highlight/45" : "fill-gold-light/75"} ${isOpening ? "motion-safe:animate-gate-glow" : ""}`}
        />
      )}
      <GateDoorLeaf x={0} hingeX={0} phase={phase} />
      <GateDoorLeaf x={DOOR_WIDTH} hingeX={OPENING_WIDTH} phase={phase} />
      {phase !== "open" && (
        <g
          style={{ transformOrigin: OPENING_CENTER }}
          className={isOpening ? "motion-safe:animate-gate-lock-unlock" : ""}
        >
          <path
            d={`M4 ${-PILLAR_HEIGHT / 2}H${OPENING_WIDTH - 4}`}
            strokeWidth="2.5"
            className="stroke-border-deco"
          />
          <circle
            cx={DOOR_WIDTH}
            cy={-PILLAR_HEIGHT / 2}
            r="5"
            strokeWidth="1.5"
            className="fill-gold stroke-heading"
          />
        </g>
      )}
    </IsoFace>
  );
}

type GateDoorLeafProps = { x: number; hingeX: number; phase: GatePhase };

function GateDoorLeaf({ x, hingeX, phase }: GateDoorLeafProps) {
  const transformOrigin = `${hingeX}px 0px`;
  const style =
    phase === "open"
      ? { transformOrigin, transform: GATE_DOOR_OPEN_TRANSFORM }
      : { transformOrigin };

  return (
    <g
      style={style}
      className={
        phase === "opening" ? "motion-safe:animate-gate-door-open" : ""
      }
    >
      <rect
        x={x}
        y={-PILLAR_HEIGHT}
        width={DOOR_WIDTH}
        height={PILLAR_HEIGHT}
        strokeWidth="1.3"
        className={`stroke-heading ${phase === "closed" ? "fill-primary" : "fill-accent-brown"}`}
      />
      <rect
        x={x + 4}
        y={4 - PILLAR_HEIGHT}
        width={DOOR_WIDTH - 8}
        height={PILLAR_HEIGHT - 8}
        fill="none"
        strokeWidth="1"
        className="stroke-border-deco"
      />
    </g>
  );
}

/** Papan emas di tengah balok gapura. */
function GateEmblem() {
  return (
    <IsoFace
      side="left"
      origin={{ u: GATE_WIDTH / 2 + 9, v: 0, z: PILLAR_HEIGHT - 8 }}
    >
      <rect
        y="-10"
        width="18"
        height="10"
        rx="2"
        strokeWidth="1.2"
        className="fill-gold stroke-heading"
      />
      <path d="M9 -8L13 -5L9 -2L5 -5Z" className="fill-primary" />
    </IsoFace>
  );
}

const GATE_CENTER = { u: GATE_WIDTH / 2, v: GATE_DEPTH / 2 };

function JavaGateRoof() {
  return (
    <>
      <IsoBlock
        u={-5}
        v={-5}
        z={ROOF_Z}
        width={GATE_WIDTH + 10}
        depth={GATE_DEPTH + 10}
        height={9}
        insetU={13}
        insetV={7}
        tone={GATE_TONES.wood}
        courses={3}
      />
      <IsoBlock
        u={14}
        v={2}
        z={ROOF_Z + 9}
        width={GATE_WIDTH - 28}
        depth={GATE_DEPTH - 4}
        height={4}
        tone={GATE_TONES.stone}
      />
      <IsoBlock
        u={11}
        v={-1}
        z={ROOF_Z + 13}
        width={GATE_WIDTH - 22}
        depth={GATE_DEPTH + 2}
        height={12}
        insetU={16}
        insetV={8.5}
        tone={GATE_TONES.wood}
        courses={3}
      />
      <IsoBlock
        u={27}
        v={7}
        z={ROOF_Z + 25}
        width={30}
        depth={4}
        height={2.5}
        tone={GATE_TONES.gold}
      />
      <GoldFinial at={{ ...GATE_CENTER, z: ROOF_Z + 28 }} />
    </>
  );
}

function SundaGateRoof() {
  const ridgeZ = ROOF_Z + 21;
  return (
    <>
      <IsoBlock
        u={-5}
        v={-9}
        z={ROOF_Z}
        width={GATE_WIDTH + 10}
        depth={GATE_DEPTH + 18}
        height={5}
        insetU={2}
        insetV={9}
        tone={GATE_TONES.wood}
        courses={2}
      />
      <CrossedHorns at={{ u: GATE_WIDTH - 1, v: GATE_CENTER.v, z: ridgeZ }} />
      <IsoBlock
        u={-3}
        v={0}
        z={ROOF_Z + 5}
        width={GATE_WIDTH + 6}
        depth={GATE_DEPTH}
        height={16}
        insetU={4}
        insetV={8.5}
        tone={GATE_TONES.wood}
        courses={4}
      />
      <CrossedHorns at={{ u: 1, v: GATE_CENTER.v, z: ridgeZ }} />
      <GoldFinial at={{ ...GATE_CENTER, z: ridgeZ }} />
    </>
  );
}
