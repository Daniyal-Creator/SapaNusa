"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  createNusaPuppetRenderer,
  type NusaPuppetRenderer,
  type PartImages,
} from "@/components/nusa/nusa-puppet-renderer";
import {
  getPuppetFrame,
  SETTLED_TIMING,
  type PuppetScene,
} from "@/lib/nusa-puppet";
import { getRigPartSrc, RIG_PARTS, type RigPoint } from "@/lib/nusa-rig";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";

/** Apa yang sedang diperankan Nusa: pose, isyarat kepala, lama berbicara, dan arah pandang. */
export type NusaPerformance = {
  pose: NusaPose;
  cue?: NusaCue;
  /** Berganti tiap reaksi baru supaya gerakan diputar lagi walau posenya sama. */
  reactionKey?: string;
  /** Lama mulut bergerak sejak reaksi dimulai; 0 bila Nusa tidak berbicara. */
  talkDurationMs: number;
  look: RigPoint;
};

type PoseChange = { from: NusaPose; startedAt: number };

// Bagian jarak ke arah pandang baru yang ditempuh tiap frame, supaya lirikan bergeser luwes.
const GAZE_EASING = 0.18;

function easeToward(current: RigPoint, target: RigPoint): RigPoint {
  return {
    x: current.x + (target.x - current.x) * GAZE_EASING,
    y: current.y + (target.y - current.y) * GAZE_EASING,
  };
}

/**
 * Menjalankan Nusa berlapis di canvas. Mengembalikan false selama potongan gambarnya dimuat,
 * supaya komponen menampilkan gambar diam sebagai gantinya.
 */
export function useNusaPuppet(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  nusaPerformance: NusaPerformance,
  isMotionReduced: boolean,
): boolean {
  const [renderer, setRenderer] = useState<NusaPuppetRenderer | null>(null);
  usePuppetRenderer(canvasRef, setRenderer);
  useCanvasResolution(canvasRef, renderer);
  usePuppetAnimation(renderer, nusaPerformance, isMotionReduced);
  return renderer !== null;
}

function usePuppetRenderer(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  onReady: (renderer: NusaPuppetRenderer | null) => void,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let isCancelled = false;
    loadPartImages()
      .then((images) => {
        if (!isCancelled) onReady(createNusaPuppetRenderer(canvas, images));
      })
      // Gambar gagal dimuat: Nusa tetap tampil sebagai gambar diam.
      .catch(() => onReady(null));
    return () => {
      isCancelled = true;
      onReady(null);
    };
  }, [canvasRef, onReady]);
}

function useCanvasResolution(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  renderer: NusaPuppetRenderer | null,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !renderer) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = window.devicePixelRatio;
      renderer.resize(Math.round(width * scale), Math.round(height * scale));
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef, renderer]);
}

function usePuppetAnimation(
  renderer: NusaPuppetRenderer | null,
  { pose, cue, reactionKey, talkDurationMs, look }: NusaPerformance,
  isMotionReduced: boolean,
) {
  const shownPose = useRef(pose);
  const shownReactionKey = useRef(reactionKey);
  const poseChange = useRef<PoseChange>({ from: pose, startedAt: 0 });
  const reactionStartedAt = useRef<number | null>(null);
  // Arah pandang berubah terus mengikuti fokus; dibaca tiap frame tanpa memulai ulang gerakan.
  const latestLook = useRef(look);
  const shownLook = useRef(look);
  useEffect(() => {
    latestLook.current = look;
  }, [look]);

  useEffect(() => {
    if (!renderer) return;
    const now = performance.now();
    const isNewPose = shownPose.current !== pose;
    const isNewReaction = shownReactionKey.current !== reactionKey;
    if (isNewPose)
      poseChange.current = { from: shownPose.current, startedAt: now };
    // Gerakan diputar ulang di setiap reaksi baru, juga saat Nusa pertama kali siap tampil.
    if (isNewPose || isNewReaction || reactionStartedAt.current === null) {
      reactionStartedAt.current = now;
    }
    shownPose.current = pose;
    shownReactionKey.current = reactionKey;

    if (isMotionReduced) {
      renderer.render(
        getPuppetFrame({ pose, previousPose: pose, cue }, SETTLED_TIMING),
      );
      return;
    }

    const startedAt = reactionStartedAt.current;
    const scene: PuppetScene = {
      pose,
      previousPose: poseChange.current.from,
      cue,
    };
    let animationFrame = 0;
    const draw = (clockMs: number) => {
      shownLook.current = easeToward(shownLook.current, latestLook.current);
      renderer.render(
        getPuppetFrame(scene, {
          sinceReactionMs: clockMs - startedAt,
          sincePoseChangeMs: clockMs - poseChange.current.startedAt,
          clockMs,
          talkDurationMs,
          look: shownLook.current,
        }),
      );
      animationFrame = requestAnimationFrame(draw);
    };
    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [renderer, pose, cue, reactionKey, talkDurationMs, isMotionReduced]);
}

async function loadPartImages(): Promise<PartImages> {
  const entries = await Promise.all(
    RIG_PARTS.map(
      async ({ id }) => [id, await loadImage(getRigPartSrc(id))] as const,
    ),
  );
  return new Map(entries);
}

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
