"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createHeldKerisDrawer } from "@/components/nusa/held-keris";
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
import { getVoiceMouth } from "@/lib/nusa-face";
import { applyKerisSlash } from "@/lib/nusa-keris-slash";
import {
  getNusaRig,
  isArticulatedOutfit,
  listOutfitRigs,
  type NusaOutfit,
} from "@/lib/nusa-outfit";
import { getRigPartSrc, type NusaRig, type RigPoint } from "@/lib/nusa-rig";
import type { NusaCue, NusaPose } from "@/lib/onboarding-mascot";

/** Apa yang sedang diperankan Nusa: busana, pose, isyarat kepala, lama berbicara, dan arah pandang. */
export type NusaPerformance = {
  outfit: NusaOutfit;
  pose: NusaPose;
  cue?: NusaCue;
  /** Berganti tiap reaksi baru supaya gerakan diputar lagi walau posenya sama. */
  reactionKey?: string;
  /** Lama mulut bergerak sejak reaksi dimulai; 0 bila Nusa tidak berbicara. */
  talkDurationMs: number;
  look: RigPoint;
  /** Volume suara Nusa yang sedang diputar (0..1), dibaca tiap frame untuk menggerakkan mulut. */
  getVoiceLevel?: () => number;
  /** Keris di tangan Nusa; hanya busana bersendi yang lengannya bisa diayunkan. */
  keris?: KerisState;
};

/** "sheathed": ruang gambar sudah diperluas tetapi keris belum tampak; "swinging": satu tebasan. */
export type KerisState = "sheathed" | "swinging";

// Panggung diperluas setengah lebar dan tinggi ke tiap sisi, sama dengan perluasan canvas di CSS,
// supaya lengan dan keris yang terayun keluar dari panggung tetap tergambar.
const ROOMY_STAGE_MARGIN = 0.5;

function getRoomyRig(rig: NusaRig): NusaRig {
  const { x, y, width, height } = rig.stage;
  const marginX = width * ROOMY_STAGE_MARGIN;
  const marginY = height * ROOMY_STAGE_MARGIN;
  return {
    ...rig,
    stage: {
      x: x - marginX,
      y: y - marginY,
      width: width + marginX * 2,
      height: height + marginY * 2,
    },
  };
}

type PoseChange = { from: NusaPose; startedAt: number };

/** Busana yang sedang dipakai Nusa beserta gambar potongannya yang sudah dimuat. */
type Wardrobe = { outfit: NusaOutfit; images: PartImages };

export type NusaPuppetState = {
  /** Busana yang sedang tampil; null selama potongan gambar pertama dimuat. */
  shownOutfit: NusaOutfit | null;
  /** Bertambah tiap Nusa berganti busana, untuk memutar efek gantinya. */
  outfitChangeCount: number;
};

type GetRenderer = () => NusaPuppetRenderer | null;

// Bagian jarak ke arah pandang baru yang ditempuh tiap frame, supaya lirikan bergeser luwes.
const GAZE_EASING = 0.18;

function easeToward(current: RigPoint, target: RigPoint): RigPoint {
  return {
    x: current.x + (target.x - current.x) * GAZE_EASING,
    y: current.y + (target.y - current.y) * GAZE_EASING,
  };
}

/**
 * Menjalankan Nusa berlapis di canvas. Busana baru baru dipakai setelah semua potongannya dimuat,
 * jadi Nusa tidak pernah tampil setengah jadi; sebelum busana pertama siap komponen menampilkan
 * gambar diam.
 */
export function useNusaPuppet(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  nusaPerformance: NusaPerformance,
  isMotionReduced: boolean,
): NusaPuppetState {
  const rendererRef = useRef<NusaPuppetRenderer | null>(null);
  const getRenderer = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) rendererRef.current ??= createNusaPuppetRenderer(canvas);
    return rendererRef.current;
  }, [canvasRef]);
  const { wardrobe, changeCount } = useWardrobe(
    nusaPerformance.outfit,
    getRenderer,
  );
  useCanvasResolution(canvasRef, getRenderer);
  usePuppetAnimation(getRenderer, wardrobe, nusaPerformance, isMotionReduced);
  return {
    shownOutfit: wardrobe?.outfit ?? null,
    outfitChangeCount: changeCount,
  };
}

function useWardrobe(outfit: NusaOutfit, getRenderer: GetRenderer) {
  const [state, setState] = useState<{
    wardrobe: Wardrobe | null;
    changeCount: number;
  }>({ wardrobe: null, changeCount: 0 });

  useEffect(() => {
    let isCancelled = false;
    loadOutfitImages(outfit)
      .then((images) => {
        // Tanpa canvas 2D Nusa tetap tampil sebagai gambar diam.
        if (isCancelled || !getRenderer()) return;
        setState(({ wardrobe, changeCount }) => ({
          wardrobe: { outfit, images },
          changeCount: wardrobe ? changeCount + 1 : changeCount,
        }));
      })
      // Gambar busana gagal dimuat: Nusa tetap memakai busana sebelumnya.
      .catch(() => undefined);
    return () => {
      isCancelled = true;
    };
  }, [outfit, getRenderer]);

  return state;
}

export function useCanvasResolution(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  getRenderer: GetRenderer,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = window.devicePixelRatio;
      getRenderer()?.resize(
        Math.round(width * scale),
        Math.round(height * scale),
      );
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef, getRenderer]);
}

function usePuppetAnimation(
  getRenderer: GetRenderer,
  wardrobe: Wardrobe | null,
  {
    pose,
    cue,
    reactionKey,
    talkDurationMs,
    look,
    getVoiceLevel,
    keris,
  }: NusaPerformance,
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
  const latestGetVoiceLevel = useRef(getVoiceLevel);
  useEffect(() => {
    latestGetVoiceLevel.current = getVoiceLevel;
  }, [getVoiceLevel]);

  useEffect(() => {
    const renderer = getRenderer();
    if (!renderer || !wardrobe) return;
    const { outfit, images } = wardrobe;
    const outfitRig = getNusaRig(outfit, pose);
    const rig = keris ? getRoomyRig(outfitRig) : outfitRig;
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
      const frame = getPuppetFrame(
        { outfit, pose, previousPose: pose, cue },
        SETTLED_TIMING,
      );
      renderer.render({ rig, images, frame });
      return;
    }

    const startedAt = reactionStartedAt.current;
    const slashStartedAt = now;
    const isSlashing = keris === "swinging" && isArticulatedOutfit(outfit);
    const scene: PuppetScene = {
      outfit,
      pose,
      previousPose: poseChange.current.from,
      cue,
    };
    let animationFrame = 0;
    const draw = (clockMs: number) => {
      shownLook.current = easeToward(shownLook.current, latestLook.current);
      const frame = getPuppetFrame(scene, {
        sinceReactionMs: clockMs - startedAt,
        sincePoseChangeMs: clockMs - poseChange.current.startedAt,
        clockMs,
        talkDurationMs,
        look: shownLook.current,
      });
      const voiceLevel = latestGetVoiceLevel.current?.();
      if (voiceLevel !== undefined) {
        frame.mouth = getVoiceMouth(frame.mouth, voiceLevel);
      }
      if (!isSlashing) {
        renderer.render({ rig, images, frame });
      } else {
        const sinceSlashMs = clockMs - slashStartedAt;
        applyKerisSlash(frame.joints, sinceSlashMs);
        renderer.render({
          rig,
          images,
          frame,
          afterDraw: createHeldKerisDrawer(rig, images, sinceSlashMs),
        });
      }
      animationFrame = requestAnimationFrame(draw);
    };
    animationFrame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationFrame);
  }, [
    getRenderer,
    wardrobe,
    pose,
    cue,
    reactionKey,
    talkDurationMs,
    keris,
    isMotionReduced,
  ]);
}

// Gambar tiap busana dimuat sekali saja per halaman, walau Nusa tampil di beberapa tempat.
const outfitImageRequests = new Map<NusaOutfit, Promise<PartImages>>();

function loadOutfitImages(outfit: NusaOutfit): Promise<PartImages> {
  const pending = outfitImageRequests.get(outfit);
  if (pending) return pending;
  const request = fetchOutfitImages(outfit);
  outfitImageRequests.set(outfit, request);
  // Permintaan yang gagal dilupakan supaya bisa dicoba lagi saat busana itu dipilih ulang.
  request.catch(() => outfitImageRequests.delete(outfit));
  return request;
}

async function fetchOutfitImages(outfit: NusaOutfit): Promise<PartImages> {
  const sources = listOutfitRigs(outfit).flatMap((rig) =>
    rig.parts.map((part) => getRigPartSrc(rig, part.id)),
  );
  const entries = await Promise.all(
    sources.map(async (src) => [src, await loadImage(src)] as const),
  );
  return new Map(entries);
}

export async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}
