"use client";

import { type CSSProperties, useState } from "react";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./nusa.module.css";
import {
  BORED_POSE_CANVAS_WIDTH,
  BORED_SIT_FRAME_COUNT,
  BROW_PATH,
  getLayerSrc,
  NUSA_RIGS,
  SAD_POSE_TEAR_SCALE,
  POSE_VIEWBOX,
  TEAR_INNER_SCALE,
  TEAR_PATH,
  SWEAT_HIGHLIGHT,
  SWEAT_INNER_PATH,
  SWEAT_OUTER_PATH,
  WATER_DROP_COLORS,
  type NusaMood,
  type NusaOutfit,
  type RigLayerName,
  type TearSpot,
} from "./rigs";

const POKE_DURATION_MS = 1800;
const SPARKLE_STAGGER_SECONDS = 0.15;
const QUESTION_MARK_PATH = "M13 13a7 7 0 1 1 10 6c-2 1-3 2-3 5";

// Not musik digambar dengan kepala not di titik asal, dalam satuan POSE_VIEWBOX.
const NOTE_HEAD = { rx: 17, ry: 12, rotate: -20 };
const NOTE_STEM = { x: 11, width: 7, height: 72 };
const SINGLE_NOTE_FLAG_PATH = "M18 -72c14 8 26 20 18 44c-2-12-9-19-18-21Z";
const BEAMED_NOTE_GAP = { x: 46, y: -12 };
const BEAM_PATH = "M11 -72L64 -84L64 -68L11 -56Z";
const NOTE_OUTLINE_WIDTH = 8;
// Not diperbesar agar tetap terbaca saat Nusa tampil kecil di samping soal.
const NOTE_SCALE = 1.8;

type MusicNoteShape = "single" | "beamed";

// Nusa berdiri lesu sebentar sebelum duduk; berdiri lagi lebih cepat karena pemain sudah kembali.
const SIT_DOWN_DELAY_MS = 250;
const SIT_DOWN_MS = 900;
const STAND_UP_MS = 600;
// Senandung dan not musik baru dimulai setelah Nusa selesai duduk.
const BORED_SETTLED_MS = SIT_DOWN_DELAY_MS + SIT_DOWN_MS;
const BORED_SETTLED_STYLE = {
  "--settled-delay": `${BORED_SETTLED_MS}ms`,
} as CSSProperties;

type BoredMotion = "sit-down" | "stand-up";

const BORED_MOTION_ANIMATIONS: Record<BoredMotion, CSSProperties> = {
  "sit-down": {
    animationDuration: `${SIT_DOWN_MS}ms`,
    animationDelay: `${SIT_DOWN_DELAY_MS}ms`,
  },
  "stand-up": {
    animationDuration: `${STAND_UP_MS}ms`,
    animationDirection: "reverse",
  },
};

const MUSIC_NOTES: {
  shape: MusicNoteShape;
  driftX: string;
  delaySeconds: number;
  fillClassName: string;
}[] = [
  {
    shape: "single",
    driftX: "40px",
    delaySeconds: 0,
    fillClassName: "fill-primary",
  },
  {
    shape: "beamed",
    driftX: "70px",
    delaySeconds: 0.8,
    fillClassName: "fill-gold",
  },
  {
    shape: "single",
    driftX: "20px",
    delaySeconds: 1.6,
    fillClassName: "fill-accent-brown",
  },
];

const SPARKLES = [
  {
    left: "10%",
    top: "20%",
    dx: "-160%",
    dy: "-210%",
    fillClassName: "fill-gold",
  },
  {
    left: "80%",
    top: "18%",
    dx: "160%",
    dy: "-230%",
    fillClassName: "fill-border-deco",
  },
  {
    left: "5%",
    top: "55%",
    dx: "-190%",
    dy: "-50%",
    fillClassName: "fill-gold",
  },
  {
    left: "88%",
    top: "50%",
    dx: "190%",
    dy: "-80%",
    fillClassName: "fill-gold",
  },
  {
    left: "45%",
    top: "2%",
    dx: "0%",
    dy: "-240%",
    fillClassName: "fill-highlight",
  },
];

type NusaProps = {
  outfit: NusaOutfit;
  mood?: NusaMood;
  /** Wajib berisi lebar, misalnya "w-24 lg:w-40". Tinggi mengikuti rasio gambar. */
  className: string;
  /** False bila Nusa berada di dalam tombol lain, karena tombol tidak boleh bersarang. */
  isInteractive?: boolean;
};

export function Nusa({
  outfit,
  mood = "idle",
  className,
  isInteractive = true,
}: NusaProps) {
  const [poke, setPoke] = useExpiringState<true>(POKE_DURATION_MS);
  const [isStandingUp, setIsStandingUp] = useExpiringState<true>(STAND_UP_MS);
  const [previousMood, setPreviousMood] = useState(mood);
  // Saat Nusa berhenti bosan, ia berdiri dulu dari duduknya sebelum menampilkan mood baru.
  if (mood !== previousMood) {
    setPreviousMood(mood);
    if (previousMood === "bored") setIsStandingUp(true);
  }
  const shownMood: NusaMood = poke ? "happy" : isStandingUp ? "bored" : mood;
  const { aspectRatio } = NUSA_RIGS[outfit];
  const Root = isInteractive ? "button" : "span";

  return (
    <Root
      {...(isInteractive
        ? {
            type: "button" as const,
            "aria-label": UI_TEXT.nusa[outfit],
            onClick: () => setPoke(true),
          }
        : { "aria-hidden": true })}
      data-mood={shownMood}
      className={`${styles.nusa} ${className}`}
      style={{ aspectRatio }}
    >
      <span className={`${styles.shadow} bg-heading/15`} />
      <MoodBody
        outfit={outfit}
        mood={shownMood}
        boredMotion={isStandingUp ? "stand-up" : "sit-down"}
      />
      {shownMood === "happy" && <Sparkles />}
      {shownMood === "wave" && <WaveMark />}
      {shownMood === "think" && <QuestionMarks />}
    </Root>
  );
}

type MoodBodyProps = {
  outfit: NusaOutfit;
  mood: NusaMood;
  boredMotion: BoredMotion;
};

// Mood yang punya ilustrasi utuh memakai gambarnya sendiri; mood lain digerakkan lewat rig berlapis.
function MoodBody({ outfit, mood, boredMotion }: MoodBodyProps) {
  switch (mood) {
    case "sad":
      return <SadPoseBody outfit={outfit} />;
    case "happy":
      return <CheerJump outfit={outfit} />;
    case "bored":
      return (
        <BoredPoseBody key={boredMotion} outfit={outfit} motion={boredMotion} />
      );
    default:
      return <RiggedBody outfit={outfit} mood={mood} />;
  }
}

type BoredPoseBodyProps = {
  outfit: NusaOutfit;
  motion: BoredMotion;
};

// Nusa perlahan duduk bertopang dagu lalu bersenandung, atau berdiri lagi dengan urutan gambar yang sama dibalik.
function BoredPoseBody({ outfit, motion }: BoredPoseBodyProps) {
  return (
    <>
      <span className={styles.rig} style={BORED_SETTLED_STYLE}>
        <span
          className={styles.boredSprite}
          style={{
            ...BORED_MOTION_ANIMATIONS[motion],
            width: BORED_POSE_CANVAS_WIDTH,
            backgroundImage: `url(${getLayerSrc(outfit, "bored-sit-sprite")})`,
            backgroundSize: `${BORED_SIT_FRAME_COUNT * 100}% 100%`,
            animationTimingFunction: `steps(${BORED_SIT_FRAME_COUNT}, jump-none)`,
          }}
        />
      </span>
      {motion === "sit-down" && <MusicNotes outfit={outfit} />}
    </>
  );
}

function MusicNotes({ outfit }: { outfit: NusaOutfit }) {
  const { noteOrigin } = NUSA_RIGS[outfit].boredPose;

  return (
    // Di luar rig dan di atas lapisan lain agar not tetap terlihat saat melayang melewati gelembung soal.
    <svg
      viewBox={POSE_VIEWBOX}
      preserveAspectRatio="none"
      className={`${styles.layer} z-10 overflow-visible`}
      style={BORED_SETTLED_STYLE}
    >
      <g
        transform={`translate(${noteOrigin.x} ${noteOrigin.y}) scale(${NOTE_SCALE})`}
      >
        {MUSIC_NOTES.map(({ shape, driftX, delaySeconds, fillClassName }) => (
          <g
            key={delaySeconds}
            className={styles.note}
            style={
              {
                "--drift-x": driftX,
                animationDelay: `calc(var(--settled-delay) + ${delaySeconds}s)`,
              } as CSSProperties
            }
          >
            <MusicNote shape={shape} fillClassName={fillClassName} />
          </g>
        ))}
      </g>
    </svg>
  );
}

type MusicNoteProps = {
  shape: MusicNoteShape;
  fillClassName: string;
};

function MusicNote({ shape, fillClassName }: MusicNoteProps) {
  const headOffsets =
    shape === "beamed" ? [{ x: 0, y: 0 }, BEAMED_NOTE_GAP] : [{ x: 0, y: 0 }];

  return (
    <g
      data-upright
      className={`${fillClassName} origin-center stroke-page transform-fill`}
      strokeWidth={NOTE_OUTLINE_WIDTH}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {headOffsets.map(({ x, y }) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse
            rx={NOTE_HEAD.rx}
            ry={NOTE_HEAD.ry}
            transform={`rotate(${NOTE_HEAD.rotate})`}
          />
          <rect
            x={NOTE_STEM.x}
            y={-NOTE_STEM.height}
            width={NOTE_STEM.width}
            height={NOTE_STEM.height}
          />
        </g>
      ))}
      <path d={shape === "beamed" ? BEAM_PATH : SINGLE_NOTE_FLAG_PATH} />
    </g>
  );
}

// Nusa berdiri biasa, melompat, lalu mendarat dalam pose bersorak; kedua gambar bertukar di puncak lompatan.
function CheerJump({ outfit }: { outfit: NusaOutfit }) {
  return (
    <>
      <span className={`${styles.layer} ${styles.cheerTakeoff}`}>
        <RiggedBody outfit={outfit} mood="idle" />
      </span>
      <span className={`${styles.layer} ${styles.cheerLanding}`}>
        <RigLayer outfit={outfit} layer="cheer" />
      </span>
    </>
  );
}

type RiggedBodyProps = {
  outfit: NusaOutfit;
  mood: NusaMood;
};

function RiggedBody({ outfit, mood }: RiggedBodyProps) {
  const { pivots } = NUSA_RIGS[outfit];

  return (
    <span className={styles.rig}>
      <RigLayer
        outfit={outfit}
        layer="tail"
        className={styles.tail}
        pivot={pivots.tail}
      />
      <RigLayer outfit={outfit} layer="body" />
      <span
        className={`${styles.layer} ${styles.arm}`}
        style={{ transformOrigin: pivots.shoulder }}
      >
        <RigLayer
          outfit={outfit}
          layer="hand"
          className={styles.hand}
          pivot={pivots.wrist}
        />
        <RigLayer outfit={outfit} layer="sleeve" />
      </span>
      <span
        className={`${styles.layer} ${styles.head}`}
        style={{ transformOrigin: pivots.head }}
      >
        <RigLayer outfit={outfit} layer="head" />
        {mood === "think" && <ThinkingFace outfit={outfit} />}
      </span>
    </span>
  );
}

// Ekor dipisah dari badan agar tetap bisa bergoyang lemas; badan terisak dan air mata terus menetes.
function SadPoseBody({ outfit }: { outfit: NusaOutfit }) {
  const { tailPivot, tearSpots } = NUSA_RIGS[outfit].sadPose;

  return (
    <span className={styles.rig}>
      <RigLayer
        outfit={outfit}
        layer="sad-tail"
        className={styles.tail}
        pivot={tailPivot}
      />
      <RigLayer outfit={outfit} layer="sad-body" />
      <svg
        viewBox={POSE_VIEWBOX}
        preserveAspectRatio="none"
        className={styles.layer}
      >
        <TearDrops spots={tearSpots} scale={SAD_POSE_TEAR_SCALE} />
      </svg>
    </span>
  );
}

type TearDropsProps = {
  spots: TearSpot[];
  scale?: number;
};

function TearDrops({ spots, scale = 1 }: TearDropsProps) {
  return spots.map(({ x, y, delaySeconds }) => (
    <g
      key={`${x}-${delaySeconds}`}
      transform={`translate(${x} ${y}) scale(${scale})`}
      stroke="none"
    >
      <g className={styles.tear} style={{ animationDelay: `${delaySeconds}s` }}>
        <path d={TEAR_PATH} fill={WATER_DROP_COLORS.outer} />
        <path
          d={TEAR_PATH}
          transform={`scale(${TEAR_INNER_SCALE})`}
          fill={WATER_DROP_COLORS.inner}
        />
      </g>
    </g>
  ));
}

type RigLayerProps = {
  outfit: NusaOutfit;
  layer: RigLayerName;
  className?: string;
  pivot?: string;
};

function RigLayer({ outfit, layer, className = "", pivot }: RigLayerProps) {
  return (
    <span
      className={`${styles.layer} ${className}`}
      style={{
        backgroundImage: `url(${getLayerSrc(outfit, layer)})`,
        transformOrigin: pivot,
      }}
    />
  );
}

// Wajah bingung ditumpuk di atas kepala biasa, jadi kepala tidak kosong selama lapisannya dimuat.
function ThinkingFace({ outfit }: { outfit: NusaOutfit }) {
  const { faceViewBox, browOffset, sweatOffset } = NUSA_RIGS[outfit];

  return (
    <>
      <RigLayer outfit={outfit} layer="sclera" />
      <RigLayer outfit={outfit} layer="iris" className={styles.iris} />
      <RigLayer outfit={outfit} layer="head-eyeless" />
      <svg
        viewBox={faceViewBox}
        preserveAspectRatio="none"
        className={styles.layer}
      >
        <g transform={`translate(${browOffset.x} ${browOffset.y})`}>
          <path d={BROW_PATH} className={`${styles.brow} fill-heading`} />
        </g>
        <g transform={`translate(${sweatOffset.x} ${sweatOffset.y})`}>
          <g className={styles.sweat}>
            <path d={SWEAT_OUTER_PATH} fill={WATER_DROP_COLORS.outer} />
            <path d={SWEAT_INNER_PATH} fill={WATER_DROP_COLORS.inner} />
            <ellipse
              {...SWEAT_HIGHLIGHT}
              fill={WATER_DROP_COLORS.highlight}
              opacity={WATER_DROP_COLORS.highlightOpacity}
            />
          </g>
        </g>
      </svg>
    </>
  );
}

function Sparkles() {
  return SPARKLES.map(({ left, top, dx, dy, fillClassName }, index) => (
    <svg
      key={index}
      viewBox="0 0 16 16"
      className={`${styles.sparkle} ${fillClassName}`}
      style={
        {
          left,
          top,
          "--dx": dx,
          "--dy": dy,
          animationDelay: `${index * SPARKLE_STAGGER_SECONDS}s`,
        } as CSSProperties
      }
    >
      <path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
    </svg>
  ));
}

function WaveMark() {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      strokeWidth="5"
      strokeLinecap="round"
      className={`${styles.waveMark} stroke-gold`}
    >
      <path d="M10 4 18 18M2 16l12 6" />
    </svg>
  );
}

function QuestionMarks() {
  return (
    <>
      <QuestionMark className={`${styles.questionLarge} text-primary`} />
      <QuestionMark className={`${styles.questionSmall} text-accent-brown`} />
    </>
  );
}

function QuestionMark({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <g data-upright className="origin-center transform-fill">
        <path d={QUESTION_MARK_PATH} strokeWidth="9" className="stroke-page" />
        <circle cx="20" cy="33" r="5" className="fill-page" />
        <path d={QUESTION_MARK_PATH} strokeWidth="4.5" stroke="currentColor" />
        <circle cx="20" cy="33" r="2.8" fill="currentColor" />
      </g>
    </svg>
  );
}
