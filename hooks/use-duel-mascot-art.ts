"use client";

import { useEffect, useState } from "react";
import { paintDuelScene } from "@/components/share/duel-scene-painter";
import { findDuelMascotArt, type DuelMascotArt } from "@/lib/duel-share-art";
import { getDuelSceneMascotPlan } from "@/lib/duel-share-poses";
import type { DuelOutcome } from "@/lib/game/duel";
import type { NusaOutfit } from "@/lib/nusa-outfit";

type PaintedScene = { key: string; art: DuelMascotArt | null };

// Adegan yang sama dirakit sekali saja, walau kartunya dibuka ulang atau formatnya diganti.
const sceneRequests = new Map<string, Promise<DuelMascotArt | null>>();

function requestScene(key: string, outcome: DuelOutcome, outfit: NusaOutfit) {
  const pending = sceneRequests.get(key);
  if (pending) return pending;
  const scene = paintDuelScene(getDuelSceneMascotPlan(outcome), outfit);
  sceneRequests.set(key, scene);
  // Gambar yang gagal dimuat dilupakan supaya dicoba lagi saat kartunya dibuka ulang.
  scene.catch(() => sceneRequests.delete(key));
  return scene;
}

/**
 * Gambar maskot pemain untuk kartu hasil Adu Kosakata. Busana yang punya gambar pose ilustrator
 * langsung memakainya; busana lain dirakit dari rig di canvas, null selama dirakit atau bila gagal.
 */
export function useDuelMascotArt(
  outcome: DuelOutcome,
  outfit: NusaOutfit,
): DuelMascotArt | null {
  const illustratedArt = findDuelMascotArt(outfit, outcome);
  const key = `${outcome}:${outfit}`;
  const [painted, setPainted] = useState<PaintedScene | null>(null);

  useEffect(() => {
    if (illustratedArt) return;
    let isCancelled = false;
    requestScene(key, outcome, outfit)
      .catch(() => null)
      .then((art) => {
        if (!isCancelled) setPainted({ key, art });
      });
    return () => {
      isCancelled = true;
    };
  }, [illustratedArt, key, outcome, outfit]);

  if (illustratedArt) return illustratedArt;
  return painted?.key === key ? painted.art : null;
}
