"use client";

import { type Ref, useId, useState } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./locked-unit-cover.module.css";
import type { UnitCoverPhase } from "./path-geometry";
import { buildCoverClouds } from "./unit-cover-geometry";

const text = UI_TEXT.learn;

const COVER_CLOUDS = buildCoverClouds();

const CLOUD_PUFFS = [
  { cx: 52, cy: 84, r: 32 },
  { cx: 92, cy: 56, r: 40 },
  { cx: 144, cy: 50, r: 44 },
  { cx: 190, cy: 80, r: 34 },
  { cx: 122, cy: 88, r: 38 },
] as const;
const CLOUD_OUTLINE_WIDTH = 2.5;
const CLOUD_SHADE_OFFSET_Y = -9;

const CHAIN_LINK_SPACING = 34;
const CHAIN_HEIGHT = 20;

// Empat potong rantai berangkat dari gembok ke tiap sudut, jadi masing-masing bisa tertarik keluar sendiri.
const CHAIN_TURNS = [
  "rotate(var(--chain-angle))",
  "rotate(calc(var(--chain-angle) * -1))",
  "rotate(calc(180deg + var(--chain-angle)))",
  "rotate(calc(180deg - var(--chain-angle)))",
] as const;

type LockedUnitCoverProps = {
  phase: Exclude<UnitCoverPhase, "hidden">;
  previousUnitOrder: number;
  /** Titik tengah gembok, tujuan geser layar saat unit dibuka. */
  lockRef: Ref<HTMLDivElement>;
};

/** Awan tembus pandang, rantai, dan gembok yang menyelimuti unit sampai Tes Unit sebelumnya lulus. */
export function LockedUnitCover({
  phase,
  previousUnitOrder,
  lockRef,
}: LockedUnitCoverProps) {
  return (
    <div
      className={`absolute inset-0 z-40 ${phase === "unlocking" ? `pointer-events-none ${styles.unlocking}` : ""}`}
    >
      <div
        aria-hidden="true"
        className={`absolute -inset-y-4 inset-x-0 bg-surface opacity-35 mask-[linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)] lg:mask-[radial-gradient(closest-side,black_72%,transparent)] ${styles.fog}`}
      />
      {COVER_CLOUDS.map((cloud) => (
        <div
          key={cloud.id}
          aria-hidden="true"
          className={`absolute -translate-1/2 ${styles.cloud}`}
          style={cloud.style}
        >
          <div className={`opacity-50 ${styles.cloudDrift}`}>
            <CloudArt isFlipped={cloud.isFlipped} />
          </div>
        </div>
      ))}
      <div
        ref={lockRef}
        className="absolute top-64 left-0 z-10 w-full lg:top-1/2"
      >
        {CHAIN_TURNS.map((turn) => (
          <div
            key={turn}
            aria-hidden="true"
            className={`absolute top-0 left-1/2 origin-left ${styles.chain}`}
            style={{ transform: turn }}
          >
            <div className={`-translate-y-1/2 ${styles.chainLinks}`}>
              <ChainArt />
            </div>
          </div>
        ))}
        <UnitPadlock hint={text.unitLocked(previousUnitOrder)} />
      </div>
    </div>
  );
}

function UnitPadlock({ hint }: { hint: string }) {
  const [rattleCount, setRattleCount] = useState(0);

  return (
    <div className="absolute top-0 left-1/2 flex w-max -translate-x-1/2 -translate-y-14 flex-col items-center gap-2">
      <button
        type="button"
        aria-label={hint}
        onClick={() => setRattleCount((count) => count + 1)}
        className={`w-24 cursor-pointer rounded-3xl lg:w-28 ${styles.lock}`}
      >
        <span
          key={rattleCount}
          className={`block ${rattleCount > 0 ? styles.rattling : ""}`}
        >
          <PadlockArt />
        </span>
      </button>
      <p
        aria-hidden="true"
        className={`rounded-full border-2 border-border-deco bg-card px-4 py-1.5 text-center text-sm font-extrabold text-heading shadow-card ${styles.sign}`}
      >
        {hint}
      </p>
    </div>
  );
}

function CloudArt({ isFlipped }: { isFlipped: boolean }) {
  return (
    <svg
      viewBox="0 0 240 130"
      className={`h-auto w-full overflow-visible ${isFlipped ? "-scale-x-100" : ""}`}
    >
      <g className="fill-border-deco">
        {CLOUD_PUFFS.map((puff) => (
          <circle key={puff.cx} {...puff} r={puff.r + CLOUD_OUTLINE_WIDTH} />
        ))}
      </g>
      <g className="fill-surface-strong">
        {CLOUD_PUFFS.map((puff) => (
          <circle key={puff.cx} {...puff} />
        ))}
      </g>
      <g className="fill-card">
        {CLOUD_PUFFS.map((puff) => (
          <circle
            key={puff.cx}
            cx={puff.cx}
            cy={puff.cy + CLOUD_SHADE_OFFSET_Y / 2}
            r={puff.r + CLOUD_SHADE_OFFSET_Y / 2}
          />
        ))}
      </g>
      {/* Ukel Mega Mendung, senada dengan awan di latar Jalur Belajar. */}
      <path
        d="M66 84c0-17 25-17 25 0 0 10-13 10-13 2M136 70c0-21 31-21 31 0 0 13-17 13-17 2"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-highlight"
      />
    </svg>
  );
}

/** Satu mata rantai tampak depan dan satu tampak samping, diulang sepanjang rantai. */
function ChainArt() {
  const patternId = `unit-chain-${useId()}`;

  return (
    <svg width="100%" height={CHAIN_HEIGHT} className="block">
      <defs>
        <pattern
          id={patternId}
          width={CHAIN_LINK_SPACING}
          height={CHAIN_HEIGHT}
          patternUnits="userSpaceOnUse"
        >
          <rect
            x="3"
            y="4"
            width="21"
            height="12"
            rx="6"
            fill="none"
            strokeWidth="6.5"
            className="stroke-heading"
          />
          <rect
            x="3"
            y="4"
            width="21"
            height="12"
            rx="6"
            fill="none"
            strokeWidth="3.5"
            className="stroke-bronze"
          />
          <rect
            x="19"
            y="6.5"
            width="17"
            height="7"
            rx="3.5"
            strokeWidth="1.5"
            className="fill-bronze-light stroke-heading"
          />
          <rect
            x="-15"
            y="6.5"
            width="17"
            height="7"
            rx="3.5"
            strokeWidth="1.5"
            className="fill-bronze-light stroke-heading"
          />
        </pattern>
      </defs>
      <rect width="100%" height={CHAIN_HEIGHT} fill={`url(#${patternId})`} />
    </svg>
  );
}

function PadlockArt() {
  return (
    <svg
      viewBox="0 0 100 116"
      aria-hidden="true"
      className="h-auto w-full overflow-visible drop-shadow-[0_8px_10px_rgb(75_32_2/0.3)]"
    >
      <g className={styles.shackle} fill="none" strokeLinecap="round">
        <path
          d="M27 58V34a23 23 0 0 1 46 0V58"
          strokeWidth="16"
          className="stroke-heading"
        />
        <path
          d="M27 58V34a23 23 0 0 1 46 0V58"
          strokeWidth="10.5"
          className="stroke-bronze-light"
        />
      </g>
      <rect
        x="10"
        y="52"
        width="80"
        height="60"
        rx="14"
        strokeWidth="3"
        className="fill-map-mid stroke-heading"
      />
      <rect
        x="11.5"
        y="53.5"
        width="77"
        height="50"
        rx="12.5"
        className="fill-gold"
      />
      <path
        d="M20 61h42"
        strokeWidth="4"
        strokeLinecap="round"
        className="stroke-gold-light"
      />
      <circle cx="50" cy="75" r="8" className="fill-heading" />
      <path d="M46.5 78h7l2.5 16h-12Z" className="fill-heading" />
    </svg>
  );
}
