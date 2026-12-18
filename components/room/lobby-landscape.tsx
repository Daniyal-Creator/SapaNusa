"use client";

import type { ComponentType } from "react";
import { useLocalHour } from "@/hooks/use-local-hour";
import { getTimeOfDay, type TimeOfDay } from "@/lib/game/time-of-day";
import type { LanguageCode } from "@/lib/languages";
import { JavaScenery } from "./scenery/java-scenery";
import { SCENE_HEIGHT, SCENE_WIDTH } from "./scenery/scenery-parts";
import styles from "./scenery/scenery.module.css";
import { SundaScenery } from "./scenery/sunda-scenery";

const SCENERIES: Record<
  LanguageCode,
  ComponentType<{ timeOfDay: TimeOfDay }>
> = {
  jv: JavaScenery,
  su: SundaScenery,
};

// Dipakai selama jam pemain belum diketahui; pemandangannya tetap tersembunyi sampai waktunya pasti.
const PLACEHOLDER_TIME: TimeOfDay = "day";

type LobbyLandscapeProps = {
  languageCode: LanguageCode;
  /** Sedikit diburamkan saat bermain, supaya perhatian tetap pada kotak soal. */
  isBlurred?: boolean;
};

// Pemandangan daerah bahasa yang dimainkan, mengikuti jam di perangkat pemain. Pemandangan ditambatkan
// ke tepi bawah layar supaya tanah lapang tempat maskot berdiri selalu terlihat. Hiasan saja.
export function LobbyLandscape({
  languageCode,
  isBlurred = false,
}: LobbyLandscapeProps) {
  const hour = useLocalHour();
  const timeOfDay = hour === null ? null : getTimeOfDay(hour);
  const Scenery = SCENERIES[languageCode];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-page"
    >
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
        data-time={timeOfDay ?? undefined}
        // Diperbesar sedikit saat buram supaya tepi layar tidak ikut memudar.
        className={`${styles.scene} ${isBlurred ? "scale-[1.03] blur-[3px]" : ""}`}
      >
        <Scenery timeOfDay={timeOfDay ?? PLACEHOLDER_TIME} />
      </svg>
    </div>
  );
}
