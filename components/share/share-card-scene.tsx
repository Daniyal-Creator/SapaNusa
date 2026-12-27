import type { ComponentType } from "react";
import { JavaScenery } from "@/components/room/scenery/java-scenery";
import {
  GROUND_TOP_Y,
  SCENE_HEIGHT,
} from "@/components/room/scenery/scenery-parts";
import { SundaScenery } from "@/components/room/scenery/sunda-scenery";
import { BeadRow, TumpalRow } from "@/components/ui/svg-motifs";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import type { TimeOfDay } from "@/lib/game/time-of-day";
import type { LanguageCode } from "@/lib/languages";
import styles from "./share-card-scene.module.css";

const SCENERIES: Record<
  LanguageCode,
  ComponentType<{ timeOfDay: TimeOfDay }>
> = {
  jv: JavaScenery,
  su: SundaScenery,
};

type SceneCrop = {
  /** Tepi kiri potongan pemandangan, dalam satuan pemandangan. */
  startX: number;
  width: number;
  /** Letak garis tanah di kartu, dalam piksel. */
  groundY: number;
};

// Potongan dipilih agar gunung dan rumah adatnya terlihat di samping Nusa dan medali.
const SCENE_CROPS: Record<ShareCardFormat, SceneCrop> = {
  landscape: { startX: 0, width: 1600, groundY: 470 },
  story: { startX: 620, width: 884, groundY: 1360 },
  square: { startX: 0, width: 1600, groundY: 690 },
};

type ShareCardSceneProps = {
  languageCode: LanguageCode;
  format: ShareCardFormat;
  /** Letak garis tanah di kartu dalam piksel, bila kartunya butuh tanah lebih rendah dari bawaannya. */
  groundY?: number;
};

/** Latar kartu bagikan: pemandangan daerah bahasanya di pagi keemasan, dibingkai pinggiran kain tumpal. */
export function ShareCardScene({
  languageCode,
  format,
  groundY = SCENE_CROPS[format].groundY,
}: ShareCardSceneProps) {
  const Scenery = SCENERIES[languageCode];
  const { startX, width } = SCENE_CROPS[format];
  const card = SHARE_CARD_SIZES[format];
  const scale = card.width / width;
  const sceneTop = groundY - GROUND_TOP_Y * scale;
  const sceneBottom = sceneTop + SCENE_HEIGHT * scale;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <svg
        viewBox={`${startX} 0 ${width} ${SCENE_HEIGHT}`}
        className={`absolute inset-x-0 w-full ${styles.scene}`}
        style={{ top: sceneTop, height: SCENE_HEIGHT * scale }}
      >
        <Scenery timeOfDay="dawn" />
      </svg>
      <div
        className={`absolute inset-x-0 bottom-0 ${styles.groundFill}`}
        // Tumpang tindih satu piksel agar tidak ada celah di sambungannya.
        style={{ top: sceneBottom - 1 }}
      />
      <CornerBushes baseY={sceneBottom} />
      <ClothBorder position="top" width={card.width / BORDER_SCALES[format]} />
      <ClothBorder
        position="bottom"
        width={card.width / BORDER_SCALES[format]}
      />
    </div>
  );
}

// Gumpalan semak dari tepi kartu ke tengah, relatif terhadap pangkal tanaman di pemandangan.
const BUSH_LEAVES = [
  { x: 0, y: -10, radius: 78, className: styles.bushShade },
  { x: 70, y: 26, radius: 58, className: styles.bushShade },
  { x: 4, y: 58, radius: 84, className: styles.bush },
  { x: 84, y: 84, radius: 52, className: styles.bush },
] as const;
const BUSH_WIDTH = 160;
const BUSH_HEIGHT = 260;
const BUSH_TOP_OFFSET = 90;

/** Semak di kedua sisi kartu yang menutup pangkal pohon tempat pemandangan terpotong. */
function CornerBushes({ baseY }: { baseY: number }) {
  return ["left-0", "right-0 -scale-x-100"].map((sideClassName) => (
    <svg
      key={sideClassName}
      viewBox={`0 ${-BUSH_TOP_OFFSET} ${BUSH_WIDTH} ${BUSH_HEIGHT}`}
      width={BUSH_WIDTH}
      height={BUSH_HEIGHT}
      className={`absolute ${styles.scene} ${sideClassName}`}
      style={{ top: baseY - BUSH_TOP_OFFSET }}
    >
      {BUSH_LEAVES.map(({ x, y, radius, className }) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r={radius}
          className={className}
        />
      ))}
    </svg>
  ));
}

// Kartu landscape yang pendek memakai pinggiran lebih tipis agar tidak memakan banyak tinggi.
const BORDER_SCALES: Record<ShareCardFormat, number> = {
  landscape: 0.6,
  story: 1,
  square: 1,
};

// Kerapatan tumpal: 18 buah di tiap 1080 px, agar pinggirannya sama tebal di semua ukuran kartu.
const BORDER_TUMPAL_PER_PIXEL = 18 / 1080;

type ClothBorderProps = {
  position: "top" | "bottom";
  /** Lebar pinggiran dalam satuan gambarnya; tingginya selalu 80 satuan, lalu diperkecil seukuran lebar kartu. */
  width: number;
};

/** Pinggiran kain songket: pita cokelat bermanik emas dengan deret tumpal berlapis. */
function ClothBorder({ position, width }: ClothBorderProps) {
  const row = {
    startX: 0,
    endX: width,
    count: Math.round(width * BORDER_TUMPAL_PER_PIXEL),
  };

  return (
    <svg
      viewBox={`0 0 ${width} 80`}
      className={`absolute inset-x-0 w-full ${position === "top" ? "top-0" : "bottom-0 -scale-y-100"}`}
    >
      <rect width={width} height="30" className="fill-ribbon" />
      <TumpalRow
        {...row}
        baseY={29}
        height={48}
        pointsDown
        className="fill-ribbon"
      />
      <TumpalRow
        {...row}
        baseY={34}
        height={28}
        pointsDown
        className="fill-gold"
      />
      <BeadRow {...row} centerY={15} radius={6} className="fill-gold-light" />
    </svg>
  );
}
