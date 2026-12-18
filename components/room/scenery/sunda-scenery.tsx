import type { TimeOfDay } from "@/lib/game/time-of-day";
import {
  BambooClump,
  Birds,
  Clearing,
  Clouds,
  Mist,
  motionDelay,
  Sky,
  Smoke,
  TreeLine,
  useSvgId,
} from "./scenery-parts";
import styles from "./scenery.module.css";

const CRATER = { x: 720, y: 318 };

const TEA_HILLS = [
  { centerX: 300, baseY: 650, radiusX: 380, radiusY: 150 },
  { centerX: 1280, baseY: 650, radiusX: 420, radiusY: 140 },
  { centerX: 820, baseY: 680, radiusX: 320, radiusY: 110 },
] as const;
const TEA_ROW_SPACING = 22;

const VILLAGE_HOUSES = [
  { x: 1010, y: 592, scale: 0.45 },
  { x: 1080, y: 600, scale: 0.4 },
] as const;

const STILT_POSTS_X = [16, 70, 130, 190, 224] as const;
const RIVER_SHINES = [
  { d: "M600 640 h 26", delaySeconds: 0 },
  { d: "M650 700 h 34", delaySeconds: -1 },
  { d: "M720 770 h 46", delaySeconds: -2 },
] as const;

// Sunda: Tangkuban Parahu yang seperti perahu terbalik, kebun teh, curug dan sungai, rumah panggung
// beratap ijuk, dan rumpun bambu.
export function SundaScenery({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  return (
    <>
      <Sky timeOfDay={timeOfDay} />
      <Clouds />
      <path
        d="M0 480 L130 450 L250 470 L380 436 L480 460 L1080 456 L1190 430 L1320 458 L1460 432 L1600 460 V900 H0 Z"
        className={styles.far}
      />
      <path
        d={`M300 570 C 420 470 520 380 640 330 C 690 312 ${CRATER.x - 20} ${CRATER.y} ${CRATER.x} ${CRATER.y + 8} C ${CRATER.x + 20} ${CRATER.y} 900 300 1000 318 C 1120 350 1250 470 1360 570 Z`}
        className={styles.mountain}
      />
      <path
        d="M560 400 C 620 440 650 500 660 560 M980 360 C 960 430 980 500 1020 560"
        className={styles.ridge}
      />
      <Smoke x={CRATER.x} y={CRATER.y - 4} />
      <Birds />
      <Mist y={480} durationSeconds={20} />
      <path
        d="M0 540 C 200 500 380 526 560 512 S 900 540 1100 520 S 1450 500 1600 524 V900 H0 Z"
        className={styles.mid}
      />
      {VILLAGE_HOUSES.map((house) => (
        <g
          key={house.x}
          transform={`translate(${house.x} ${house.y}) scale(${house.scale})`}
        >
          <StiltHouse />
        </g>
      ))}
      <TreeLine startX={-20} endX={1640} baseY={548} radius={15} />
      <Mist y={560} durationSeconds={26} />
      {TEA_HILLS.map((hill) => (
        <TeaHill key={hill.centerX} {...hill} />
      ))}
      <Curug />
      <g transform="translate(1180 690)">
        <StiltHouse />
      </g>
      <Clearing />
      <BambooClump x={70} y={900} height={560} lean={24} swaySeconds={6} />
      <BambooClump x={1540} y={900} height={520} lean={-24} swaySeconds={6.5} />
    </>
  );
}

type TeaHillProps = (typeof TEA_HILLS)[number];

function TeaHill({ centerX, baseY, radiusX, radiusY }: TeaHillProps) {
  const clipId = useSvgId("tea-hill");
  const outline = `M${centerX - radiusX} ${baseY} A ${radiusX} ${radiusY} 0 0 1 ${centerX + radiusX} ${baseY} Z`;
  const rowCount = Math.floor(radiusY / TEA_ROW_SPACING);

  return (
    <g>
      <clipPath id={clipId}>
        <path d={outline} />
      </clipPath>
      <path d={outline} className={styles.hill} />
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: rowCount }, (_, index) => {
          const y = baseY - radiusY + (index + 1) * TEA_ROW_SPACING;
          return (
            <path
              key={y}
              d={`M${centerX - radiusX} ${y + 30} Q ${centerX} ${y - 20} ${centerX + radiusX} ${y + 30}`}
              className={styles.row}
            />
          );
        })}
      </g>
    </g>
  );
}

// Curug kecil di tebing, mengalir menjadi sungai yang berkelok ke depan.
function Curug() {
  return (
    <g>
      <path
        d="M440 610 C 446 560 460 520 492 496 C 520 478 556 480 584 498 C 610 516 620 560 626 610 Z"
        className={styles.rock}
      />
      <path
        d="M522 490 C 530 488 542 488 550 492 L 556 604 L 516 604 Z"
        className={styles.fallBand}
      />
      <path
        d="M528 496 L528 600 M538 494 L538 600 M548 496 L548 600"
        className={`${styles.fall} ${styles.flow}`}
      />
      <path
        d="M500 600 C 540 590 600 596 620 610 C 600 650 560 660 600 700 C 640 740 700 750 760 800 L 860 800 C 760 740 700 720 680 690 C 660 660 700 630 660 606 C 630 594 560 592 500 600 Z"
        className={styles.water}
      />
      {RIVER_SHINES.map((shine) => (
        <path
          key={shine.d}
          d={shine.d}
          className={`${styles.shine} ${styles.shimmer}`}
          style={motionDelay(shine.delaySeconds)}
        />
      ))}
    </g>
  );
}

// Rumah panggung Sunda: tiang kayu, dinding bilik bambu, dan atap ijuk julang ngapak yang ujungnya
// melebar seperti sayap. Titik asal ada di kaki rumah sebelah kiri.
function StiltHouse() {
  return (
    <g>
      {STILT_POSTS_X.map((x) => (
        <rect
          key={x}
          x={x - 4}
          y="-40"
          width="8"
          height="40"
          className={styles.wood}
        />
      ))}
      <rect x="-10" y="-44" width="260" height="10" className={styles.wood} />
      <rect x="0" y="-130" width="240" height="88" className={styles.wall} />
      {[-112, -94, -76, -58].map((y) => (
        <path key={y} d={`M0 ${y} H240`} className={styles.woodLine} />
      ))}
      <rect x="96" y="-112" width="34" height="70" className={styles.wood} />
      <circle cx="190" cy="-95" r="40" className={styles.lampGlow} />
      <rect x="170" y="-110" width="40" height="30" className={styles.lamp} />
      <path d="M-36 -124 L120 -214 L276 -124 Z" className={styles.thatch} />
      <path
        d="M-36 -124 L-72 -102 L-20 -118 Z M276 -124 L312 -102 L260 -118 Z"
        className={styles.thatch}
      />
      <path d="M40 -150 L120 -196 L200 -150" className={styles.roofLine} />
    </g>
  );
}
