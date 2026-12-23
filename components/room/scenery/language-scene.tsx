"use client";

import type { ComponentType } from "react";
import { useLocalHour } from "@/hooks/use-local-hour";
import { getTimeOfDay, type TimeOfDay } from "@/lib/game/time-of-day";
import type { LanguageCode } from "@/lib/languages";
import { JavaScenery } from "./java-scenery";
import styles from "./scenery.module.css";
import { SundaScenery } from "./sunda-scenery";

const SCENERIES: Record<
  LanguageCode,
  ComponentType<{ timeOfDay: TimeOfDay }>
> = {
  jv: JavaScenery,
  su: SundaScenery,
};

// Dipakai selama jam pemain belum diketahui; pemandangannya tetap tersembunyi sampai waktunya pasti.
const PLACEHOLDER_TIME: TimeOfDay = "day";

type LanguageSceneProps = {
  languageCode: LanguageCode;
  /** Bagian pemandangan yang terlihat, dalam koordinat SCENE_WIDTH x SCENE_HEIGHT. */
  viewBox: string;
  className?: string;
};

/** Pemandangan daerah sebuah bahasa yang mengikuti jam di perangkat pemain, ditambatkan ke tepi bawah wadahnya. */
export function LanguageScene({
  languageCode,
  viewBox,
  className = "",
}: LanguageSceneProps) {
  const hour = useLocalHour();
  const timeOfDay = hour === null ? null : getTimeOfDay(hour);
  const Scenery = SCENERIES[languageCode];

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax slice"
      data-time={timeOfDay ?? undefined}
      className={`${styles.scene} ${className}`}
    >
      <Scenery timeOfDay={timeOfDay ?? PLACEHOLDER_TIME} />
    </svg>
  );
}
