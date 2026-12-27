"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  createNusaPuppetRenderer,
  type NusaPuppetRenderer,
} from "@/components/nusa/nusa-puppet-renderer";
import {
  SAVING_SCENES,
  type SavingScene,
  type SceneArt,
} from "@/components/nusa/saving/saving-scenes";
import { getPropSrc } from "@/components/nusa/saving/scene-props";
import { loadImage, useCanvasResolution } from "@/hooks/use-nusa-puppet";
import type { LanguageCode } from "@/lib/languages";
import { getSavingMascot, listMascotSources } from "@/lib/saving-scene/mascot";
import type {
  SavingActivity,
  SavingClip,
} from "@/lib/saving-scene/scene-script";

type SavingPuppetOptions = {
  activity: SavingActivity;
  clip: SavingClip;
  languageCode: LanguageCode;
  isMotionReduced: boolean;
};

// Gambar diam untuk pengguna yang mengurangi gerakan: buku di tangan Nusa, atau sikap akhir gagal.
const STILL_MOMENTS_MS: Record<SavingClip, number> = {
  saving: 1150,
  error: 6000,
};

/** Memutar adegan menyimpan di canvas; true setelah semua gambarnya siap. */
export function useSavingPuppet(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  { activity, clip, languageCode, isMotionReduced }: SavingPuppetOptions,
): boolean {
  const [scene, setScene] = useState<SavingScene | null>(null);
  const rendererRef = useRef<NusaPuppetRenderer | null>(null);
  const getRenderer = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) rendererRef.current ??= createNusaPuppetRenderer(canvas);
    return rendererRef.current;
  }, [canvasRef]);
  useCanvasResolution(canvasRef, getRenderer);

  useEffect(() => {
    let isCancelled = false;
    loadSceneArt(activity, languageCode)
      .then((art) => {
        // Tanpa canvas 2D gambar diam tetap tampil.
        if (isCancelled || !getRenderer()) return;
        setScene(SAVING_SCENES[activity].create(languageCode, art));
      })
      // Gambar gagal dimuat: gambar diam tetap tampil.
      .catch(() => undefined);
    return () => {
      isCancelled = true;
    };
  }, [activity, languageCode, getRenderer]);

  useEffect(() => {
    const renderer = getRenderer();
    if (!renderer || !scene) return;
    if (isMotionReduced) {
      scene.play(clip, 0);
      scene.render(renderer, STILL_MOMENTS_MS[clip]);
      return;
    }
    scene.play(clip, performance.now());
    let animationFrame = 0;
    const draw = (clockMs: number) => {
      scene.render(renderer, clockMs);
      animationFrame = requestAnimationFrame(draw);
    };
    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [scene, clip, isMotionReduced, getRenderer]);

  return scene !== null;
}

/** Memuat gambar adegan lebih awal, supaya animasinya langsung tampil saat hasil mulai disimpan. */
export function usePreloadSavingScene(
  activity: SavingActivity,
  languageCode: LanguageCode,
) {
  useEffect(() => {
    // Kegagalan ditangani saat adegannya benar-benar ditampilkan.
    loadSceneArt(activity, languageCode).catch(() => undefined);
  }, [activity, languageCode]);
}

// Gambar tiap adegan dimuat sekali per halaman; permintaan yang gagal dilupakan supaya bisa diulang.
const artRequests = new Map<string, Promise<SceneArt>>();

function loadSceneArt(
  activity: SavingActivity,
  languageCode: LanguageCode,
): Promise<SceneArt> {
  const key = `${activity}-${languageCode}`;
  const pending = artRequests.get(key);
  if (pending) return pending;
  const request = fetchSceneArt(activity, languageCode);
  artRequests.set(key, request);
  request.catch(() => artRequests.delete(key));
  return request;
}

async function fetchSceneArt(
  activity: SavingActivity,
  languageCode: LanguageCode,
): Promise<SceneArt> {
  const propNames = SAVING_SCENES[activity].listPropNames(languageCode);
  const [nusa, props] = await Promise.all([
    loadEntries(listMascotSources(getSavingMascot(languageCode)), (src) => src),
    loadEntries(propNames, getPropSrc),
  ]);
  return { nusa: new Map(nusa), props: Object.fromEntries(props) };
}

function loadEntries(keys: readonly string[], getSrc: (key: string) => string) {
  return Promise.all(
    keys.map(async (key) => [key, await loadImage(getSrc(key))] as const),
  );
}
