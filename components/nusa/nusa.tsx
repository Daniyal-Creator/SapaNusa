"use client";

import type { CSSProperties } from "react";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./nusa.module.css";
import {
  BROW_PATH,
  getLayerSrc,
  NUSA_RIGS,
  SWEAT_COLORS,
  SWEAT_HIGHLIGHT,
  SWEAT_INNER_PATH,
  SWEAT_OUTER_PATH,
  type NusaMood,
  type NusaOutfit,
  type RigLayerName,
} from "./rigs";

const POKE_DURATION_MS = 1800;
const SPARKLE_STAGGER_SECONDS = 0.15;
const QUESTION_MARK_PATH = "M13 13a7 7 0 1 1 10 6c-2 1-3 2-3 5";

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
  const shownMood: NusaMood = poke ? "happy" : mood;
  const { aspectRatio, pivots } = NUSA_RIGS[outfit];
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
          {shownMood === "think" && <ThinkingFace outfit={outfit} />}
        </span>
      </span>
      {shownMood === "happy" && <Sparkles />}
      {shownMood === "wave" && <WaveMark />}
      {shownMood === "think" && <QuestionMarks />}
    </Root>
  );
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
            <path d={SWEAT_OUTER_PATH} fill={SWEAT_COLORS.outer} />
            <path d={SWEAT_INNER_PATH} fill={SWEAT_COLORS.inner} />
            <ellipse
              {...SWEAT_HIGHLIGHT}
              fill={SWEAT_COLORS.highlight}
              opacity={SWEAT_COLORS.highlightOpacity}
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
      <path d={QUESTION_MARK_PATH} strokeWidth="9" className="stroke-page" />
      <circle cx="20" cy="33" r="5" className="fill-page" />
      <path d={QUESTION_MARK_PATH} strokeWidth="4.5" stroke="currentColor" />
      <circle cx="20" cy="33" r="2.8" fill="currentColor" />
    </svg>
  );
}
