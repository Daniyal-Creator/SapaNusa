"use client";

import { useEffect, useId, useState } from "react";
import { preload } from "react-dom";
import {
  getLayerSrc,
  getWalkFrameSrc,
  type NusaOutfit,
  PATH_JUMP_POSES,
  WALK_FRAME_COUNT,
  WALK_FRAME_SIZE,
} from "@/components/nusa/rigs";
import {
  isFacingRight,
  type JourneyLeg,
  journeyDurationMs,
  jumpPoseIndex,
  legProgressesAt,
  legToPathData,
  legTravelProgress,
  locateInJourney,
  type MapPoint,
  planJourney,
  pointOnLeg,
} from "@/lib/map/explorer-route";
import { getOutfitStillSrc, OUTFIT_STILL_SIZE } from "@/lib/nusa-outfit";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import styles from "./map-explorer.module.css";

// Ukuran dalam satuan layar (dikali skala peta), disetel agar tinggi tubuh Nusa sama di gambar diam, jalan, dan lompat.
const STILL_HEIGHT = 66;
const STILL_WIDTH =
  (STILL_HEIGHT * OUTFIT_STILL_SIZE.width) / OUTFIT_STILL_SIZE.height;
// Gambar sorak sama dengan mood "happy" Nusa (kanvas 746 × 1010).
const CHEER_HEIGHT = 68;
const CHEER_WIDTH = (CHEER_HEIGHT * 746) / 1010;
const SPARKLE_PATH = "M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z";
const SPARKLE_VIEWBOX = 16;
const SPARKLE_STAGGER_SECONDS = 0.25;
const HAPPY_SPARKLES = [
  { x: -30, y: -58, size: 10, fillClassName: "fill-gold" },
  { x: 29, y: -64, size: 8, fillClassName: "fill-gold-light" },
  { x: -34, y: -28, size: 7, fillClassName: "fill-gold-light" },
  { x: 33, y: -32, size: 9, fillClassName: "fill-gold" },
] as const;
const WALK_HEIGHT = 65;
const JUMP_HEIGHT = 71;
const JUMP_CANVAS = { width: 550, height: 650 } as const;
const WALK_FRAME_MS = 90;
// Nusa berhenti di samping pin bahasa, bukan menutupinya.
const STAND_OFFSET_X = 20;
const SHADOW_RADIUS_X = 15;
const SHADOW_RADIUS_Y = 4;
const MIN_SHADOW_SCALE = 0.45;
const SHADOW_FADE_LIFT = 60;
const TRAIL_WIDTH = 2.6;
const WALK_DASH = "7 6";
const JUMP_DASH = "0.1 6";
const TRAIL_REVEAL_WIDTH = 14;
const TRAIL_START_RADIUS = 4;
const RESTING_TRAIL_OPACITY = 0.6;
const BUBBLE_HEIGHT = 24;
const BUBBLE_GAP = 4;
// Sama dengan tinggi lompatan di keyframes happy-bounce.
const HAPPY_BOUNCE_HEIGHT = 6;
const BUBBLE_CHAR_WIDTH = 6.4;
const BUBBLE_PADDING_X = 22;
const BUBBLE_TAIL = 6;
const BUBBLE_FONT_SIZE = 11;
// Mask cukup luas untuk seluruh peta, karena batas bawaannya mengikuti kotak garis yang tipis.
const MASK_EXTENT = 4000;

// Gambar diam memakai nama busana lengkap, sedangkan frame jalan dan lompat memakai kode bahasa.
const STILL_OUTFITS = { jv: "jawa", su: "sunda" } as const;

type Trip = {
  key: string;
  legs: JourneyLeg[];
  /** Pulau tempat Nusa berada saat tiap leg dimulai. */
  legIslands: string[];
  endPoint: MapPoint;
  endIsland: string;
  fromOutfit: NusaOutfit;
  toOutfit: NusaOutfit;
  totalMs: number;
};

type MapExplorerProps = {
  /** Berubah setiap kali pemain memilih wilayah baru, memicu perjalanan. */
  destinationKey: string;
  destination: MapPoint;
  destinationIsland: string;
  coastByIsland: ReadonlyMap<string, MapPoint[]>;
  outfit: NusaOutfit;
  message: string;
  /** Satuan peta per piksel layar pada zoom sekarang. */
  unitScale: number;
};

export function MapExplorer({
  destinationKey,
  destination,
  destinationIsland,
  coastByIsland,
  outfit,
  message,
  unitScale,
}: MapExplorerProps) {
  const [trip, setTrip] = useState<Trip>(() => {
    const standPoint = besidePin(destination, unitScale);
    return {
      key: destinationKey,
      legs: [],
      legIslands: [],
      endPoint: standPoint,
      endIsland: destinationIsland,
      fromOutfit: outfit,
      toOutfit: outfit,
      totalMs: 0,
    };
  });
  const [elapsedMs, setElapsedMs] = useState(0);
  const position = locateInJourney(trip.legs, elapsedMs);

  // Perjalanan baru dimulai dari tempat Nusa sekarang, termasuk bila ia masih di tengah jalan.
  if (destinationKey !== trip.key) {
    const start = position
      ? pointOnLeg(position.leg, position.legProgress).ground
      : trip.endPoint;
    const startIsland = position
      ? trip.legIslands[position.legIndex]
      : trip.endIsland;
    const isCrossing = startIsland !== destinationIsland;
    const endPoint = besidePin(destination, unitScale);
    const legs = planJourney({
      from: start,
      to: endPoint,
      fromCoast: isCrossing ? (coastByIsland.get(startIsland) ?? []) : [],
      toCoast: isCrossing ? (coastByIsland.get(destinationIsland) ?? []) : [],
      unitsPerScreenPx: unitScale,
    });
    const jumpIndex = legs.findIndex((leg) => leg.kind === "jump");
    setTrip({
      key: destinationKey,
      legs,
      legIslands: legs.map((_, index) =>
        jumpIndex >= 0 && index > jumpIndex ? destinationIsland : startIsland,
      ),
      endPoint,
      endIsland: destinationIsland,
      fromOutfit: position ? trip.fromOutfit : trip.toOutfit,
      toOutfit: outfit,
      totalMs: journeyDurationMs(legs),
    });
    setElapsedMs(0);
  }

  useJourneyClock(trip, setElapsedMs);
  preloadJourneyFrames(outfit);

  return (
    <g pointerEvents="none" aria-hidden="true">
      <ExplorerTrail
        legs={trip.legs}
        elapsedMs={elapsedMs}
        isResting={!position}
        unitScale={unitScale}
      />
      {position ? (
        <TravellingNusa
          outfit={trip.fromOutfit}
          leg={position.leg}
          legProgress={position.legProgress}
          elapsedInLegMs={position.elapsedInLegMs}
          unitScale={unitScale}
        />
      ) : (
        <RestingNusa
          key={trip.key}
          outfit={trip.toOutfit}
          point={trip.endPoint}
          hasArrived={trip.legs.length > 0}
          message={message}
          unitScale={unitScale}
        />
      )}
    </g>
  );
}

function besidePin(point: MapPoint, unitScale: number): MapPoint {
  return { x: point.x + STAND_OFFSET_X * unitScale, y: point.y };
}

function useJourneyClock(trip: Trip, onTick: (elapsedMs: number) => void) {
  useEffect(() => {
    if (trip.totalMs === 0) return;
    if (prefersReducedMotion()) {
      const frame = requestAnimationFrame(() => onTick(trip.totalMs));
      return () => cancelAnimationFrame(frame);
    }
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const elapsed = Math.min(trip.totalMs, now - startedAt);
      onTick(elapsed);
      if (elapsed < trip.totalMs) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [trip, onTick]);
}

// Semua frame dimuat sejak awal supaya tidak ada frame kosong di tengah langkah.
function preloadJourneyFrames(outfit: NusaOutfit) {
  for (let index = 0; index < WALK_FRAME_COUNT; index += 1) {
    preload(getWalkFrameSrc(outfit, index), { as: "image" });
  }
  for (const pose of PATH_JUMP_POSES) {
    preload(getLayerSrc(outfit, pose), { as: "image" });
  }
  preload(getOutfitStillSrc(STILL_OUTFITS[outfit]), { as: "image" });
  preload(getLayerSrc(outfit, "cheer"), { as: "image" });
}

type TravellingNusaProps = {
  outfit: NusaOutfit;
  leg: JourneyLeg;
  legProgress: number;
  elapsedInLegMs: number;
  unitScale: number;
};

function TravellingNusa({
  outfit,
  leg,
  legProgress,
  elapsedInLegMs,
  unitScale,
}: TravellingNusaProps) {
  const { ground, lift } = pointOnLeg(leg, legProgress);
  const liftOnScreen = lift / unitScale;
  const frame =
    leg.kind === "walk"
      ? {
          src: getWalkFrameSrc(
            outfit,
            Math.floor(elapsedInLegMs / WALK_FRAME_MS) % WALK_FRAME_COUNT,
          ),
          height: WALK_HEIGHT,
          width: (WALK_HEIGHT * WALK_FRAME_SIZE.width) / WALK_FRAME_SIZE.height,
        }
      : {
          src: getLayerSrc(outfit, PATH_JUMP_POSES[jumpPoseIndex(legProgress)]),
          height: JUMP_HEIGHT,
          width: (JUMP_HEIGHT * JUMP_CANVAS.width) / JUMP_CANVAS.height,
        };

  return (
    <g transform={`translate(${ground.x}, ${ground.y}) scale(${unitScale})`}>
      <GroundShadow liftOnScreen={liftOnScreen} />
      <image
        href={frame.src}
        x={-frame.width / 2}
        y={-frame.height - liftOnScreen}
        width={frame.width}
        height={frame.height}
        // Frame digambar menghadap kanan; dibalik saat berjalan ke kiri.
        transform={isFacingRight(leg) ? undefined : "scale(-1, 1)"}
      />
    </g>
  );
}

function GroundShadow({ liftOnScreen }: { liftOnScreen: number }) {
  const shrink = Math.max(
    MIN_SHADOW_SCALE,
    1 - liftOnScreen / SHADOW_FADE_LIFT,
  );
  return (
    <ellipse
      cx="0"
      cy="0"
      rx={SHADOW_RADIUS_X * shrink}
      ry={SHADOW_RADIUS_Y * shrink}
      className="fill-heading opacity-25"
    />
  );
}

type RestingNusaProps = {
  outfit: NusaOutfit;
  point: MapPoint;
  hasArrived: boolean;
  message: string;
  unitScale: number;
};

function RestingNusa({
  outfit,
  point,
  hasArrived,
  message,
  unitScale,
}: RestingNusaProps) {
  return (
    <g transform={`translate(${point.x}, ${point.y}) scale(${unitScale})`}>
      <GroundShadow liftOnScreen={0} />
      {hasArrived ? (
        <HappyNusa outfit={outfit} />
      ) : (
        <image
          href={getOutfitStillSrc(STILL_OUTFITS[outfit])}
          x={-STILL_WIDTH / 2}
          y={-STILL_HEIGHT}
          width={STILL_WIDTH}
          height={STILL_HEIGHT}
        />
      )}
      <SpeechBubble message={message} />
    </g>
  );
}

// Sampai di tujuan, Nusa masuk mood bahagia: pose sorak yang sama dengan mood "happy", melompat kecil berulang dan berkilau.
function HappyNusa({ outfit }: { outfit: NusaOutfit }) {
  return (
    <>
      <g className={`${styles.figure} ${styles.happy}`}>
        <image
          href={getLayerSrc(outfit, "cheer")}
          x={-CHEER_WIDTH / 2}
          y={-CHEER_HEIGHT}
          width={CHEER_WIDTH}
          height={CHEER_HEIGHT}
        />
      </g>
      {HAPPY_SPARKLES.map(({ x, y, size, fillClassName }, index) => (
        <path
          key={index}
          d={SPARKLE_PATH}
          transform={`translate(${x - size / 2}, ${y - size / 2}) scale(${size / SPARKLE_VIEWBOX})`}
          className={`${styles.sparkle} ${fillClassName}`}
          style={{ animationDelay: `${index * SPARKLE_STAGGER_SECONDS}s` }}
        />
      ))}
    </>
  );
}

type ExplorerTrailProps = {
  legs: JourneyLeg[];
  elapsedMs: number;
  isResting: boolean;
  unitScale: number;
};

// Jejak putus-putus untuk jalan dan titik-titik untuk lompatan, terbuka mengikuti langkah Nusa.
function ExplorerTrail({
  legs,
  elapsedMs,
  isResting,
  unitScale,
}: ExplorerTrailProps) {
  const maskPrefix = useId();
  if (legs.length === 0) return null;

  const legProgresses = legProgressesAt(legs, elapsedMs);
  return (
    <g opacity={isResting ? RESTING_TRAIL_OPACITY : 1}>
      <circle
        cx={legs[0].from.x}
        cy={legs[0].from.y}
        r={TRAIL_START_RADIUS * unitScale}
        strokeWidth={1.5 * unitScale}
        className="fill-gold stroke-primary"
      />
      {legs.map((leg, index) => {
        const legProgress = legProgresses[index];
        const maskId = `${maskPrefix}-${index}`;
        const pathData = legToPathData(leg);
        const dash = leg.kind === "walk" ? WALK_DASH : JUMP_DASH;
        return (
          <g key={maskId}>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x={-MASK_EXTENT}
              y={-MASK_EXTENT}
              width={MASK_EXTENT * 2}
              height={MASK_EXTENT * 2}
            >
              <path
                d={pathData}
                fill="none"
                stroke="white"
                strokeWidth={TRAIL_REVEAL_WIDTH * unitScale}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - legTravelProgress(leg, legProgress)}
              />
            </mask>
            <path
              d={pathData}
              fill="none"
              mask={`url(#${maskId})`}
              strokeWidth={TRAIL_WIDTH * unitScale}
              strokeDasharray={dash
                .split(" ")
                .map((part) => Number(part) * unitScale)
                .join(" ")}
              strokeLinecap="round"
              className="stroke-primary"
            />
          </g>
        );
      })}
    </g>
  );
}

function SpeechBubble({ message }: { message: string }) {
  const width = message.length * BUBBLE_CHAR_WIDTH + BUBBLE_PADDING_X;
  // Diberi ruang untuk lompatan kecil Nusa yang sedang bahagia.
  const bottom = -CHEER_HEIGHT - HAPPY_BOUNCE_HEIGHT - BUBBLE_GAP;
  const top = bottom - BUBBLE_HEIGHT;

  return (
    <g className={styles.bubble}>
      <rect
        x={-width / 2}
        y={top}
        width={width}
        height={BUBBLE_HEIGHT}
        rx={BUBBLE_HEIGHT / 2}
        strokeWidth="1.6"
        className="fill-page stroke-primary"
      />
      <path
        d={`M${-BUBBLE_TAIL} ${bottom - 0.8} L0 ${bottom + BUBBLE_TAIL} L${BUBBLE_TAIL} ${bottom - 0.8}`}
        strokeWidth="1.6"
        strokeLinejoin="round"
        className="fill-page stroke-primary"
      />
      <text
        x="0"
        y={top + BUBBLE_HEIGHT / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={BUBBLE_FONT_SIZE}
        fontWeight="800"
        className="fill-heading"
      >
        {message}
      </text>
    </g>
  );
}
