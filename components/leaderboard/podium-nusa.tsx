"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  createNusaPuppetRenderer,
  type NusaPuppetRenderer,
} from "@/components/nusa/nusa-puppet-renderer";
import type { NusaOutfit as LegacyNusaOutfit } from "@/components/nusa/rigs";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  getPodiumPuppetFrame,
  getPodiumRig,
  getTrophyPlacement,
  PODIUM_BURST_DURATION_MS,
  PODIUM_ENTRANCE_DELAY_MS,
  PODIUM_NUSA_LAND_OFFSET_MS,
  PODIUM_NUSA_TOUCHDOWN_MS,
  SETTLED_PODIUM_TIMING,
  toPodiumOutfit,
  type PodiumOutfit,
  type PodiumRank,
} from "@/lib/leaderboard-podium";
import { getOutfitStillSrc } from "@/lib/nusa-outfit";
import { getRigPartSrc, SUNDA_RIG } from "@/lib/nusa-rig";
import { UI_TEXT } from "@/lib/ui-text";
import { featherElbows, type FeatheredRigImages } from "./feather-elbows";
import { drawPodiumTrophy } from "./podium-trophy-art";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const STAGE_ASPECT_RATIO = `${SUNDA_RIG.stage.width} / ${SUNDA_RIG.stage.height}`;
const HOVER_COOLDOWN_MS = 1800;

const BURST_SPARKLES = [
  { left: "12%", top: "18%", dx: "-26px", dy: "-32px", delay: "0ms" },
  { left: "84%", top: "16%", dx: "28px", dy: "-34px", delay: "90ms" },
  { left: "20%", top: "48%", dx: "-34px", dy: "-10px", delay: "160ms" },
  { left: "82%", top: "44%", dx: "32px", dy: "-14px", delay: "220ms" },
  { left: "50%", top: "4%", dx: "0px", dy: "-36px", delay: "60ms" },
] as const;

// Garis tipis di sekeliling siluet merapikan tepi potongan yang bergerigi dan ujung potongan tanpa garis tepi.
const SILHOUETTE_OUTLINE_CLASS =
  "[filter:drop-shadow(0.75px_0_0_#3b2416)_drop-shadow(-0.75px_0_0_#3b2416)_drop-shadow(0_0.75px_0_#3b2416)_drop-shadow(0_-0.75px_0_#3b2416)]";

const podiumImageCache = new Map<PodiumOutfit, Promise<FeatheredRigImages>>();

function loadPodiumOutfitImages(
  outfit: PodiumOutfit,
): Promise<FeatheredRigImages> {
  const existing = podiumImageCache.get(outfit);
  if (existing) return existing;
  const rig = getPodiumRig(outfit);
  const request = Promise.all(
    rig.parts.map(async (part) => {
      const src = getRigPartSrc(rig, part.id);
      const image = new Image();
      image.src = src;
      await image.decode();
      return [src, image] as const;
    }),
  )
    .then((entries) => new Map(entries))
    // Sambungan siku dipudarkan agar lengan tidak tampak terpotong saat menekuk tinggi memegang piala.
    .then((loaded) => featherElbows(rig, loaded));
  request.catch(() => podiumImageCache.delete(outfit));
  podiumImageCache.set(outfit, request);
  return request;
}

type PodiumNusaProps = {
  outfit: LegacyNusaOutfit;
  rank: PodiumRank;
  nickname: string;
  className?: string;
};

/**
 * Maskot Nusa bersendi penuh di puncak podium yang menggenggam piala Emas/Perak/Perunggu
 * dan bereaksi bersorak saat mendarat, disentuh, atau diklik.
 */
export function PodiumNusa({
  outfit,
  rank,
  nickname,
  className = "",
}: PodiumNusaProps) {
  const podiumOutfit = toPodiumOutfit(outfit);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<NusaPuppetRenderer | null>(null);
  const burstStartedAtRef = useRef<number>(Number.NEGATIVE_INFINITY);
  const lastHoverAtRef = useRef<number>(0);
  const [rigImages, setRigImages] = useState<FeatheredRigImages | null>(null);
  const [sparkleBurstKey, setSparkleBurstKey] = useExpiringState<number>(
    PODIUM_BURST_DURATION_MS,
  );
  const burstCounterRef = useRef(0);
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);

  const getRenderer = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) rendererRef.current ??= createNusaPuppetRenderer(canvas);
    return rendererRef.current;
  }, []);

  const triggerCheer = useCallback(() => {
    if (isMotionReduced) return;
    burstStartedAtRef.current = performance.now();
    burstCounterRef.current += 1;
    setSparkleBurstKey(burstCounterRef.current);
  }, [isMotionReduced, setSparkleBurstKey]);

  const handlePointerEnter = useCallback(() => {
    if (isMotionReduced) return;
    const now = performance.now();
    if (now - lastHoverAtRef.current < HOVER_COOLDOWN_MS) return;
    lastHoverAtRef.current = now;
    triggerCheer();
  }, [isMotionReduced, triggerCheer]);

  useEffect(() => {
    let isCancelled = false;
    loadPodiumOutfitImages(podiumOutfit)
      .then((loaded) => {
        if (isCancelled || !getRenderer()) return;
        setRigImages(loaded);
      })
      .catch(() => undefined);
    return () => {
      isCancelled = true;
    };
  }, [podiumOutfit, getRenderer]);

  // Sambutan bersorak otomatis begitu Nusa mendarat di atas balok podiumnya.
  useEffect(() => {
    if (isMotionReduced) return;
    const landDelayMs =
      PODIUM_ENTRANCE_DELAY_MS[rank] +
      PODIUM_NUSA_LAND_OFFSET_MS +
      PODIUM_NUSA_TOUCHDOWN_MS;
    const timer = window.setTimeout(() => {
      burstStartedAtRef.current = performance.now();
    }, landDelayMs);
    return () => window.clearTimeout(timer);
  }, [rank, isMotionReduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = window.devicePixelRatio || 1;
      getRenderer()?.resize(Math.round(width * dpr), Math.round(height * dpr));
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [getRenderer]);

  useEffect(() => {
    const renderer = getRenderer();
    if (!renderer || !rigImages) return;
    const rig = getPodiumRig(podiumOutfit);

    const renderFrame = (clockMs: number, sinceBurstMs: number) => {
      const timing = { clockMs, sinceBurstMs };
      const frame = getPodiumPuppetFrame(rank, timing);
      renderer.render({
        rig,
        images: rigImages.images,
        seamPatches: rigImages.seamPatches,
        frame,
        afterDraw: (context, stage, joints) => {
          const placement = getTrophyPlacement(
            rank,
            podiumOutfit,
            stage,
            joints,
            timing,
          );
          drawPodiumTrophy(context, rank, placement);
        },
      });
    };

    if (isMotionReduced) {
      renderFrame(
        SETTLED_PODIUM_TIMING.clockMs,
        SETTLED_PODIUM_TIMING.sinceBurstMs,
      );
      return;
    }

    let animationFrame = 0;
    const tick = (clockMs: number) => {
      const sinceBurstMs = Number.isFinite(burstStartedAtRef.current)
        ? clockMs - burstStartedAtRef.current
        : Number.POSITIVE_INFINITY;
      renderFrame(clockMs, sinceBurstMs);
      animationFrame = requestAnimationFrame(tick);
    };
    animationFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrame);
  }, [getRenderer, rigImages, podiumOutfit, rank, isMotionReduced]);

  const isReady = rigImages !== null;

  return (
    <button
      type="button"
      onClick={triggerCheer}
      onPointerEnter={handlePointerEnter}
      aria-label={UI_TEXT.leaderboard.cheerMascot(nickname, rank)}
      className={`group relative block cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
      style={{ aspectRatio: STAGE_ASPECT_RATIO }}
    >
      {/* Bayangan kaki lembut di permukaan podium agar Nusa tampak benar-benar menapak. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[18%] bottom-[2%] left-[18%] h-[7%] rounded-full bg-heading/20 blur-[2px] transition-transform duration-300 group-hover:scale-x-105"
      />
      {!isReady && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-contain bg-bottom bg-no-repeat"
          style={{
            backgroundImage: `url(${getOutfitStillSrc(podiumOutfit)})`,
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 size-full ${SILHOUETTE_OUTLINE_CLASS} transition-opacity duration-300 ${isReady ? "opacity-100" : "opacity-0"}`}
      />
      {sparkleBurstKey !== null && (
        <span
          key={sparkleBurstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          {BURST_SPARKLES.map(({ left, top, dx, dy, delay }, index) => (
            <svg
              key={index}
              viewBox="0 0 16 16"
              className="absolute size-3.5 fill-gold drop-shadow-[0_1px_1px_rgba(75,32,2,0.35)] motion-safe:animate-podium-sparkle sm:size-4"
              style={
                {
                  left,
                  top,
                  "--sparkle-dx": dx,
                  "--sparkle-dy": dy,
                  animationDelay: delay,
                } as CSSProperties
              }
            >
              <path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
            </svg>
          ))}
        </span>
      )}
    </button>
  );
}
