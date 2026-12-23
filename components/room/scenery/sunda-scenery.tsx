import type { TimeOfDay } from "@/lib/game/time-of-day";
import { Clearing } from "./scenery-ground";
import {
  Birds,
  Clouds,
  Fireflies,
  HazeBand,
  Mist,
  Mountain,
  motionDelay,
  Sky,
  Smoke,
  useSvgId,
  Vignette,
} from "./scenery-parts";
import { BambooClump, Shrub, TreeLine } from "./scenery-plants";
import styles from "./scenery.module.css";

const CRATER = { x: 720, y: 318 };

const TEA_HILLS = [
  { centerX: 300, baseY: 650, radiusX: 380, radiusY: 150 },
  { centerX: 1280, baseY: 650, radiusX: 420, radiusY: 140 },
  { centerX: 820, baseY: 680, radiusX: 320, radiusY: 110 },
] as const;
const TEA_ROW_SPACING = 20;
// Pohon pelindung yang tumbuh tinggi dan ramping di antara kebun teh.
const SHADE_TREES = [
  { x: 210, y: 540, height: 70 },
  { x: 380, y: 530, height: 84 },
  { x: 1180, y: 548, height: 74 },
  { x: 1400, y: 540, height: 66 },
] as const;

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
const RIVER_STONES = [
  { cx: 596, cy: 662, rx: 14, ry: 7 },
  { cx: 694, cy: 716, rx: 18, ry: 8 },
  { cx: 640, cy: 736, rx: 12, ry: 6 },
  { cx: 800, cy: 790, rx: 20, ry: 8 },
] as const;
const FOAM_PUFFS = [
  { cx: 520, cy: 604, r: 10, delaySeconds: 0 },
  { cx: 538, cy: 608, r: 13, delaySeconds: -0.5 },
  { cx: 556, cy: 604, r: 10, delaySeconds: -1 },
] as const;
const CLIFF_MOSS = [
  { cx: 470, cy: 540, rx: 26, ry: 14 },
  { cx: 596, cy: 520, rx: 22, ry: 12 },
  { cx: 500, cy: 500, rx: 18, ry: 10 },
] as const;

// Garis-garis ijuk yang menjuntai di tepi atap, dan anyaman bilik bambu di dinding.
const THATCH_STRAND_STEP = 9;
const WEAVE_STEP = 12;

function buildThatchStrands(): string {
  const strands: string[] = [];
  for (let x = -30; x <= 270; x += THATCH_STRAND_STEP) {
    strands.push(`M${x} -124 v 6`);
  }
  return strands.join(" ");
}

function buildWeave(): string {
  const lines: string[] = [];
  for (let x = -88; x < 240; x += WEAVE_STEP) {
    lines.push(`M${x} -42 l 88 -88`, `M${x + 88} -42 l -88 -88`);
  }
  return lines.join(" ");
}

const THATCH_STRANDS = buildThatchStrands();
const WEAVE = buildWeave();

// Sunda: Tangkuban Parahu yang seperti perahu terbalik di depan Burangrang, kebun teh dengan pohon
// pelindung, curug dan sungai berbatu, rumah panggung beratap ijuk dengan leuit, dan rumpun bambu.
export function SundaScenery({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  return (
    <>
      <Sky timeOfDay={timeOfDay} />
      <Clouds />
      <path
        d="M0 450 L140 420 L280 444 L420 410 L560 432 L700 414 L860 436 L1000 408 L1140 430 L1280 404 L1440 428 L1600 410 V900 H0 Z"
        className={styles.farther}
      />
      <path
        d="M0 480 L130 450 L250 470 L380 436 L480 460 L1080 456 L1190 430 L1320 458 L1460 432 L1600 460 V900 H0 Z"
        className={styles.far}
      />
      <Mountain
        className={styles.mountainBack}
        outline="M-40 560 C 40 470 120 380 200 350 L 250 340 L 300 352 C 380 390 460 470 540 560 Z"
        leftFace="M-40 560 C 40 470 120 380 200 350 L 250 340 C 220 420 180 500 150 560 Z"
        rightFace="M250 340 L 300 352 C 380 390 460 470 540 560 L 340 560 C 310 480 280 400 250 340 Z"
      />
      <Mountain
        outline={`M300 570 C 420 470 520 380 640 330 C 690 312 ${CRATER.x - 20} ${CRATER.y} ${CRATER.x} ${CRATER.y + 8} C ${CRATER.x + 20} ${CRATER.y} 900 300 1000 318 C 1120 350 1250 470 1360 570 Z`}
        leftFace={`M300 570 C 420 470 520 380 640 330 C 690 312 ${CRATER.x - 20} ${CRATER.y} ${CRATER.x} ${CRATER.y + 8} C 680 380 620 470 600 570 Z`}
        rightFace={`M1000 318 C 1120 350 1250 470 1360 570 L 1060 570 C 1040 470 1020 380 1000 318 Z`}
      />
      <path
        d="M560 400 C 620 440 650 500 660 560 M980 360 C 960 430 980 500 1020 560 M820 330 C 820 400 840 480 860 560"
        className={styles.ridge}
      />
      <path
        d={`M${CRATER.x - 60} ${CRATER.y + 12} C ${CRATER.x - 20} ${CRATER.y + 20} ${CRATER.x + 20} ${CRATER.y + 20} ${CRATER.x + 60} ${CRATER.y + 10}`}
        className={styles.litEdge}
      />
      <TreeLine startX={320} endX={1350} baseY={566} radius={10} />
      <Smoke x={CRATER.x} y={CRATER.y - 4} />
      <Birds />
      <HazeBand bottomY={570} height={170} />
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
      <HazeBand bottomY={600} height={80} />
      <Mist y={560} durationSeconds={26} />
      {TEA_HILLS.map((hill) => (
        <TeaHill key={hill.centerX} {...hill} />
      ))}
      {SHADE_TREES.map((tree) => (
        <ShadeTree key={tree.x} {...tree} />
      ))}
      <Curug />
      <g transform="translate(1180 690)">
        <StiltHouse />
        <g transform="translate(-110 0)">
          <Leuit />
        </g>
      </g>
      <Clearing />
      <BambooClump x={70} y={900} height={560} lean={24} swaySeconds={6} />
      <BambooClump x={1540} y={900} height={520} lean={-24} swaySeconds={6.5} />
      <Shrub x={210} y={920} scale={0.9} />
      <Shrub x={1400} y={920} scale={1} />
      <Fireflies />
      <Vignette />
    </>
  );
}

type TeaHillProps = (typeof TEA_HILLS)[number];

// Bukit teh: barisan perdu teh yang membulat mengikuti lengkung bukit, dengan jalan setapak pemetik teh.
function TeaHill({ centerX, baseY, radiusX, radiusY }: TeaHillProps) {
  const clipId = useSvgId("tea-hill");
  const outline = `M${centerX - radiusX} ${baseY} A ${radiusX} ${radiusY} 0 0 1 ${centerX + radiusX} ${baseY} Z`;
  const rowCount = Math.floor(radiusY / TEA_ROW_SPACING) + 1;
  const pathX = centerX + radiusX * 0.15;

  return (
    <g>
      <clipPath id={clipId}>
        <path d={outline} />
      </clipPath>
      <path d={outline} className={styles.hill} />
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: rowCount }, (_, index) => {
          const y = baseY - radiusY + (index + 1) * TEA_ROW_SPACING;
          const row = `M${centerX - radiusX} ${y + 30} Q ${centerX} ${y - 20} ${centerX + radiusX} ${y + 30}`;
          return (
            <g key={y}>
              <path d={row} className={styles.teaGap} />
              <path d={row} className={styles.teaRow} />
            </g>
          );
        })}
        <path
          d={`M${pathX} ${baseY - radiusY} C ${pathX - 60} ${baseY - radiusY * 0.6} ${pathX + 50} ${baseY - radiusY * 0.3} ${pathX - 20} ${baseY}`}
          className={styles.footpath}
          strokeWidth={6}
        />
        <path
          d={`M${centerX - radiusX} ${baseY} A ${radiusX} ${radiusY} 0 0 1 ${centerX + radiusX} ${baseY}`}
          className={styles.litEdge}
          strokeWidth={8}
        />
      </g>
    </g>
  );
}

type ShadeTreeProps = (typeof SHADE_TREES)[number];

function ShadeTree({ x, y, height }: ShadeTreeProps) {
  const crownY = y - height;
  return (
    <g>
      <path
        d={`M${x} ${y} V ${crownY}`}
        className={styles.trunk}
        strokeWidth={4}
      />
      <path
        d={`M${x} ${crownY + height * 0.25} L ${x - height * 0.2} ${crownY} M${x} ${crownY + height * 0.3} L ${x + height * 0.22} ${crownY}`}
        className={styles.trunk}
        strokeWidth={3}
      />
      <ellipse
        cx={x - height * 0.2}
        cy={crownY}
        rx={height * 0.26}
        ry={height * 0.12}
        className={styles.leafDark}
      />
      <ellipse
        cx={x + height * 0.2}
        cy={crownY + height * 0.02}
        rx={height * 0.24}
        ry={height * 0.11}
        className={styles.leafDark}
      />
      <ellipse
        cx={x}
        cy={crownY - height * 0.08}
        rx={height * 0.3}
        ry={height * 0.13}
        className={styles.leaf}
      />
    </g>
  );
}

// Curug di tebing berlumut: air jatuh ke kolam berbuih, lalu mengalir menjadi sungai berbatu ke depan.
function Curug() {
  const fallId = useSvgId("fall");
  return (
    <g>
      <defs>
        <linearGradient id={fallId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.skyBottom} />
          <stop offset="1" className={styles.hazeTop} />
        </linearGradient>
      </defs>
      <path
        d="M430 612 C 432 560 446 520 470 500 C 486 470 520 470 540 478 C 560 466 600 470 612 494 C 636 520 640 570 640 612 Z"
        className={styles.rock}
      />
      <path
        d="M430 612 C 432 560 446 520 470 500 C 486 470 520 470 522 490 L 516 612 Z"
        className={styles.faceLeft}
      />
      <path
        d="M556 490 C 560 466 600 470 612 494 C 636 520 640 570 640 612 L 560 612 Z"
        className={styles.faceRight}
      />
      {CLIFF_MOSS.map((moss) => (
        <ellipse key={moss.cx} {...moss} className={styles.leaf} />
      ))}
      <path
        d="M522 490 C 530 486 544 486 552 490 L 558 606 L 514 606 Z"
        className={styles.fallBand}
      />
      <path
        d="M522 490 C 530 486 544 486 552 490 L 558 606 L 514 606 Z"
        fill={`url(#${fallId})`}
        opacity={0.5}
      />
      <path
        d="M526 496 L524 600 M536 494 L536 600 M546 496 L548 600"
        className={`${styles.fall} ${styles.flow}`}
      />
      <path
        d="M496 600 C 540 588 600 594 622 610 C 600 650 560 660 600 700 C 640 740 700 750 760 800 L 860 800 C 760 740 700 720 680 690 C 660 660 700 630 660 606 C 630 594 560 590 496 600 Z"
        className={styles.water}
      />
      <path
        d="M622 610 C 600 650 560 660 600 700 C 640 740 700 750 760 800"
        className={styles.litEdge}
      />
      {RIVER_STONES.map((stone) => (
        <ellipse key={stone.cx} {...stone} className={styles.rock} />
      ))}
      {FOAM_PUFFS.map(({ delaySeconds, ...puff }) => (
        <circle
          key={puff.cx}
          {...puff}
          className={`${styles.foam} ${styles.pulse}`}
          style={motionDelay(delaySeconds)}
        />
      ))}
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

// Rumah panggung Sunda: tiang kayu, dinding bilik bambu beranyam, tangga, dan atap ijuk julang ngapak
// yang ujungnya melebar seperti sayap. Titik asal ada di kaki rumah sebelah kiri.
function StiltHouse() {
  const wallClipId = useSvgId("bilik");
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
      <path d="M100 0 L 116 -40 M126 0 L 142 -40" className={styles.woodLine} />
      <path
        d="M104 -10 h 26 M108 -20 h 26 M112 -30 h 26"
        className={styles.woodLine}
      />
      <clipPath id={wallClipId}>
        <rect x="0" y="-130" width="240" height="88" />
      </clipPath>
      <rect x="0" y="-130" width="240" height="88" className={styles.wall} />
      <path
        d={WEAVE}
        className={styles.weave}
        clipPath={`url(#${wallClipId})`}
      />
      <rect x="0" y="-130" width="240" height="16" className={styles.shade} />
      <rect x="96" y="-112" width="34" height="70" className={styles.wood} />
      <circle cx="190" cy="-95" r="40" className={styles.lampGlow} />
      <rect x="170" y="-110" width="40" height="30" className={styles.wood} />
      <rect x="170" y="-110" width="40" height="30" className={styles.lamp} />
      <path d="M-36 -124 L120 -214 L276 -124 Z" className={styles.thatch} />
      <path d="M120 -214 L276 -124 L120 -124 Z" className={styles.faceRight} />
      <path d="M120 -214 L-36 -124 L120 -124 Z" className={styles.faceLeft} />
      <path
        d="M-36 -124 L-72 -102 L-20 -118 Z M276 -124 L312 -102 L260 -118 Z"
        className={styles.thatch}
      />
      <path d={THATCH_STRANDS} className={styles.thatchStrands} />
      <path d="M40 -150 L120 -196 L200 -150" className={styles.roofLine} />
      <path d="M108 -214 L 120 -230 L 132 -214" className={styles.roofLine} />
    </g>
  );
}

// Leuit, lumbung padi Sunda: badan kecil di atas tiang dengan atap ijuk yang tinggi.
function Leuit() {
  return (
    <g>
      <path
        d="M10 0 V -30 M60 0 V -30"
        className={styles.trunk}
        strokeWidth={6}
      />
      <rect x="4" y="-34" width="62" height="6" className={styles.wood} />
      <rect x="10" y="-84" width="50" height="50" className={styles.wall} />
      <rect x="10" y="-84" width="50" height="10" className={styles.shade} />
      <path d="M-6 -80 L 35 -150 L 76 -80 Z" className={styles.thatch} />
      <path d="M35 -150 L 76 -80 L 35 -80 Z" className={styles.faceRight} />
    </g>
  );
}
