"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import type { EnvelopeImages } from "@/components/invitation/envelope-painter";
import { createSceneLayers } from "@/components/invitation/scene-layers";
import {
  createNusaPuppetRenderer,
  type NusaPuppetRenderer,
  type PartImages,
} from "@/components/nusa/nusa-puppet-renderer";
import { loadImage } from "@/hooks/use-nusa-puppet";
import { getSceneFrame } from "@/lib/invitation-scene/choreography";
import { ENVELOPE_ART } from "@/lib/invitation-scene/envelope";
import { HANDS, INVITATION_RIG } from "@/lib/invitation-scene/mascot";
import type { ScenePhase } from "@/lib/invitation-scene/scene-phase";
import { getRigPartSrc } from "@/lib/nusa-rig";

type SceneArt = { nusa: PartImages; envelope: EnvelopeImages };

type InvitationPuppetOptions = {
  phase: ScenePhase;
  /** Langsung ke sikap akhir fase, tanpa gerakan perpindahan. */
  isSettled: boolean;
  isMotionReduced: boolean;
  onReady: () => void;
  onLoadFailed: () => void;
};

/** Menggambar Nusa dan amplopnya di canvas mengikuti fase adegan; true setelah gambarnya siap. */
export function useInvitationPuppet(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  {
    phase,
    isSettled,
    isMotionReduced,
    onReady,
    onLoadFailed,
  }: InvitationPuppetOptions,
): boolean {
  const [art, setArt] = useState<SceneArt | null>(null);
  const rendererRef = useRef<NusaPuppetRenderer | null>(null);

  useEffect(() => {
    let isCancelled = false;
    loadSceneArt()
      .then((loaded) => {
        if (isCancelled) return;
        setArt(loaded);
        onReady();
      })
      // Tanpa gambar, adegan dilewati dan isi undangan langsung tampil.
      .catch(() => {
        if (!isCancelled) onLoadFailed();
      });
    return () => {
      isCancelled = true;
    };
  }, [onReady, onLoadFailed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    rendererRef.current ??= createNusaPuppetRenderer(canvas);
    return keepLargestResolution(canvas, rendererRef.current);
  }, [canvasRef]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || !art) return;
    const startedAt = isSettled ? Number.NEGATIVE_INFINITY : performance.now();
    const draw = (clockMs: number) => {
      const elapsedMs = Math.max(clockMs - startedAt, 0);
      const scene = getSceneFrame({ phase, elapsedMs, clockMs });
      renderer.render({
        rig: INVITATION_RIG,
        images: art.nusa,
        frame: scene.puppet,
        ...createSceneLayers(scene, art.envelope, art.nusa),
      });
    };

    if (isMotionReduced) {
      draw(STILL_CLOCK_MS);
      return;
    }
    // Digambar sekarang juga supaya amplop di canvas dan di halaman berganti pada frame yang sama.
    draw(performance.now());
    let animationFrame = 0;
    const animate = (clockMs: number) => {
      draw(clockMs);
      animationFrame = requestAnimationFrame(animate);
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [art, phase, isSettled, isMotionReduced]);

  return art !== null;
}

// Saat ini mata Nusa terbuka penuh dan ekornya lurus, cocok untuk gambar diam.
const STILL_CLOCK_MS = 1500;

// Nusa mengecil saat bergeser ke samping surat. Resolusi canvas tidak ikut turun, supaya ia tetap
// tajam selama masih tampil besar di tengah layar.
function keepLargestResolution(
  canvas: HTMLCanvasElement,
  renderer: NusaPuppetRenderer | null,
) {
  let largestWidth = 0;
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const scaledWidth = Math.round(width * window.devicePixelRatio);
    if (scaledWidth <= largestWidth) return;
    largestWidth = scaledWidth;
    renderer?.resize(scaledWidth, Math.round(height * window.devicePixelRatio));
  });
  observer.observe(canvas);
  return () => observer.disconnect();
}

async function loadSceneArt(): Promise<SceneArt> {
  const [nusa, envelope] = await Promise.all([
    loadMascotImages(),
    loadEnvelopeImages(),
  ]);
  return { nusa, envelope };
}

async function loadMascotImages(): Promise<PartImages> {
  const partIds = [
    ...INVITATION_RIG.parts.map(({ id }) => id),
    ...Object.values(HANDS).map(({ id }) => id),
  ];
  const entries = await Promise.all(
    partIds.map(async (id) => {
      const src = getRigPartSrc(INVITATION_RIG, id);
      return [src, await loadImage(src)] as const;
    }),
  );
  return new Map(entries);
}

async function loadEnvelopeImages(): Promise<EnvelopeImages> {
  const [back, front, address, flapOutside, flapInside, seal, foldedLetter] =
    await Promise.all([
      loadImage(ENVELOPE_ART.back),
      loadImage(ENVELOPE_ART.front),
      loadImage(ENVELOPE_ART.address),
      loadImage(ENVELOPE_ART.flapOutside),
      loadImage(ENVELOPE_ART.flapInside),
      loadImage(ENVELOPE_ART.seal),
      loadImage(ENVELOPE_ART.foldedLetter),
    ]);
  return { back, front, address, flapOutside, flapInside, seal, foldedLetter };
}
