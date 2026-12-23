import type { TimeOfDay } from "@/lib/game/time-of-day";
import { Clearing } from "./scenery-ground";
import {
  Birds,
  Clouds,
  Fireflies,
  HazeBand,
  Mist,
  Mountain,
  type Point,
  motion,
  motionDelay,
  Sky,
  Smoke,
  Vignette,
} from "./scenery-parts";
import { BananaPlant, PalmTree, Shrub, TreeLine } from "./scenery-plants";
import styles from "./scenery.module.css";

const CRATER = { x: 800, y: 196 };

// Profil setengah candi dari tepi kanan bawah ke puncak (lebar, tinggi), dicerminkan untuk sisi kiri.
const CANDI_PROFILE = [
  [30, 0],
  [30, -16],
  [25, -16],
  [25, -38],
  [20, -38],
  [20, -56],
  [15, -56],
  [15, -70],
  [11, -70],
  [9, -84],
  [6, -88],
  [4, -98],
  [2, -102],
  [0, -116],
] as const;
type CandiPoint = (typeof CANDI_PROFILE)[number];
// Tepi tiap tingkat candi yang diberi garis dan ratna (puncak kecil) di kedua ujungnya.
const CANDI_TIERS = [
  [25, -16],
  [20, -38],
  [15, -56],
  [11, -70],
] as const;
const PINNACLE_HALF_WIDTH = 3;
const PINNACLE_HEIGHT = 10;

const PRAMBANAN_TEMPLES = [
  { x: 1262, scale: 0.5 },
  { x: 1508, scale: 0.5 },
  { x: 1318, scale: 0.7 },
  { x: 1452, scale: 0.75 },
  { x: 1385, scale: 1.15 },
] as const;
const TEMPLE_BASE_Y = 508;

// Rumpun padi berbentuk huruf V yang berjajar rapi di tengah tiap petak, seperti baru ditanam.
const RICE_CLUMP_SPACING = 32;
const RICE_CLUMP_HALF_WIDTH = 4;
const RICE_CLUMP_HEIGHT = 9;
const TERRACE_START_X = -20;
const TERRACE_END_X = 1060;

function cubicPoint(
  t: number,
  points: readonly [Point, Point, Point, Point],
): Point {
  const inverse = 1 - t;
  const weights = [
    inverse ** 3,
    3 * inverse ** 2 * t,
    3 * inverse * t ** 2,
    t ** 3,
  ];
  return {
    x: points.reduce((sum, point, index) => sum + point.x * weights[index], 0),
    y: points.reduce((sum, point, index) => sum + point.y * weights[index], 0),
  };
}

/** Deretan rumpun padi berbentuk V di sepanjang garis tengah petak sawah. */
function riceClumpsPath(y: number): string {
  const middle = [
    { x: TERRACE_START_X, y: y + 20 },
    { x: 400, y: y - 9 },
    { x: 700, y: y + 3 },
    { x: TERRACE_END_X, y: y + 2 },
  ] as const;
  const count = Math.floor(
    (TERRACE_END_X - TERRACE_START_X) / RICE_CLUMP_SPACING,
  );
  return Array.from({ length: count }, (_, index) => {
    const base = cubicPoint((index + 0.5) / count, middle);
    return `M${base.x - RICE_CLUMP_HALF_WIDTH} ${base.y - RICE_CLUMP_HEIGHT} L ${base.x} ${base.y} L ${base.x + RICE_CLUMP_HALF_WIDTH} ${base.y - RICE_CLUMP_HEIGHT}`;
  }).join(" ");
}

const TERRACES = [
  { y: 600, isFlooded: true },
  { y: 628, isFlooded: false },
  { y: 656, isFlooded: true },
  { y: 684, isFlooded: false },
] as const;

const JOGLO_PILLARS_X = [1196, 1240, 1290, 1340, 1390, 1424] as const;
const JOGLO_LANTERNS_X = [1214, 1406] as const;
const JOGLO_CENTER_X = 1310;

function candiEdge(
  centerX: number,
  scale: number,
  [width, height]: CandiPoint,
  side: 1 | -1,
): string {
  return `${centerX + side * width * scale} ${TEMPLE_BASE_Y + height * scale}`;
}

function candiPath(centerX: number, scale: number): string {
  const right = CANDI_PROFILE.map((point) =>
    candiEdge(centerX, scale, point, 1),
  );
  const left = [...CANDI_PROFILE]
    .reverse()
    .map((point) => candiEdge(centerX, scale, point, -1));
  return `M${right.join(" L")} L${left.join(" L")} Z`;
}

/** Separuh candi dari sumbu tengah ke satu sisi, untuk diwarnai terang atau gelap. */
function candiHalfPath(centerX: number, scale: number, side: 1 | -1): string {
  const edge = CANDI_PROFILE.map((point) =>
    candiEdge(centerX, scale, point, side),
  );
  return `M${centerX} ${TEMPLE_BASE_Y} L${edge.join(" L")} Z`;
}

// Jawa: Merapi yang berasap di depan Merbabu, kompleks candi Prambanan, sawah bertingkat dengan saung
// dan orang-orangan sawah, pendopo joglo, kelapa, pisang, dan semak kembang sepatu.
export function JavaScenery({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  return (
    <>
      <Sky timeOfDay={timeOfDay} />
      <Clouds />
      <path
        d="M0 440 L120 410 L260 432 L380 398 L520 424 L640 404 L760 430 L900 400 L1040 420 L1170 396 L1300 424 L1440 402 L1600 426 V900 H0 Z"
        className={styles.farther}
      />
      <path
        d="M0 470 L110 440 L230 462 L360 420 L470 450 L560 430 L1040 430 L1150 455 L1260 418 L1380 446 L1490 425 L1600 450 V900 H0 Z"
        className={styles.far}
      />
      <Mountain
        className={styles.mountainBack}
        outline="M220 540 C 330 440 420 330 520 272 L 560 262 L 600 276 C 700 340 800 440 900 540 Z"
        leftFace="M220 540 C 330 440 420 330 520 272 L 560 262 C 530 340 470 440 420 540 Z"
        rightFace="M560 262 L 600 276 C 700 340 800 440 900 540 L 640 540 C 620 440 590 340 560 262 Z"
      />
      <Mountain
        outline={`M420 560 C 560 470 660 330 760 ${CRATER.y + 14} L 785 ${CRATER.y} L 815 ${CRATER.y + 4} L 842 ${CRATER.y + 16} C 950 330 1060 470 1200 560 Z`}
        leftFace={`M420 560 C 560 470 660 330 760 ${CRATER.y + 14} L 785 ${CRATER.y} C 770 300 720 420 690 560 Z`}
        rightFace={`M815 ${CRATER.y + 4} L 842 ${CRATER.y + 16} C 950 330 1060 470 1200 560 L 900 560 C 870 420 830 300 815 ${CRATER.y + 4} Z`}
      />
      <path
        d="M790 214 C 770 300 720 390 650 470 M812 214 C 830 320 870 400 930 480 M800 230 C 800 320 790 400 780 480 M770 226 C 740 300 690 360 600 430"
        className={styles.ridge}
      />
      <TreeLine startX={430} endX={1190} baseY={548} radius={11} />
      <Smoke x={CRATER.x} y={CRATER.y - 10} />
      <Birds />
      <HazeBand bottomY={560} height={160} />
      <Mist y={470} durationSeconds={18} />
      <path
        d="M0 520 C 150 478 300 502 450 488 S 700 520 850 506 S 1150 474 1300 492 S 1500 510 1600 496 V900 H0 Z"
        className={styles.mid}
      />
      {PRAMBANAN_TEMPLES.map((temple) => (
        <Candi key={temple.x} centerX={temple.x} scale={temple.scale} />
      ))}
      <TreeLine startX={-20} endX={1240} baseY={522} radius={16} />
      <Mist y={540} durationSeconds={24} />
      <path
        d="M0 586 C 250 548 500 572 800 560 S 1300 546 1600 574 V900 H0 Z"
        className={styles.hill}
      />
      <TreeLine startX={1080} endX={1640} baseY={580} radius={22} />
      <RiceTerraces />
      <FieldHut />
      <Scarecrow />
      <Joglo />
      <PalmTree x={1110} y={668} height={190} lean={22} swaySeconds={5} />
      <PalmTree x={1530} y={690} height={230} lean={-28} swaySeconds={6} />
      <PalmTree x={150} y={660} height={200} lean={26} swaySeconds={5.5} />
      <Clearing />
      <BananaPlant x={40} y={900} height={120} lean={30} swaySeconds={4} />
      <BananaPlant x={1570} y={900} height={110} lean={-30} swaySeconds={4.5} />
      <Shrub x={150} y={915} scale={1.1} />
      <Shrub x={1460} y={920} scale={1} />
      <Fireflies />
      <Vignette />
    </>
  );
}

type CandiProps = { centerX: number; scale: number };

function Candi({ centerX, scale }: CandiProps) {
  return (
    <g>
      <path d={candiPath(centerX, scale)} className={styles.stone} />
      <path d={candiHalfPath(centerX, scale, -1)} className={styles.faceLeft} />
      <path d={candiHalfPath(centerX, scale, 1)} className={styles.faceRight} />
      {CANDI_TIERS.map(([width, height]) => {
        const halfWidth = width * scale;
        const y = TEMPLE_BASE_Y + height * scale;
        const pinnacle = (x: number) =>
          `M${x - PINNACLE_HALF_WIDTH * scale} ${y} L ${x} ${y - PINNACLE_HEIGHT * scale} L ${x + PINNACLE_HALF_WIDTH * scale} ${y} Z`;
        return (
          <g key={height}>
            <path
              d={`M${centerX - halfWidth} ${y} H ${centerX + halfWidth}`}
              className={styles.roofLine}
            />
            <path
              d={`${pinnacle(centerX - halfWidth)} ${pinnacle(centerX + halfWidth)}`}
              className={styles.stone}
            />
          </g>
        );
      })}
      <rect
        x={centerX - 5 * scale}
        y={TEMPLE_BASE_Y - 34 * scale}
        width={10 * scale}
        height={18 * scale}
        className={styles.rock}
      />
    </g>
  );
}

function RiceTerraces() {
  return TERRACES.map(({ y, isFlooded }, index) => {
    const upperEdge = `M-20 ${y + 6} C 400 ${y - 22} 700 ${y - 6} 1060 ${y - 18}`;
    const lowerEdge = `M-20 ${y + 34} C 400 ${y + 4} 700 ${y + 12} 1060 ${y + 22}`;
    return (
      <g key={y}>
        <path
          d={`${upperEdge} C 1110 ${y - 18} 1110 ${y + 22} 1060 ${y + 22} C 700 ${y + 12} 400 ${y + 4} -20 ${y + 34} Z`}
          className={isFlooded ? styles.water : styles.hill}
        />
        <path d={riceClumpsPath(y)} className={styles.seedlings} />
        <path d={upperEdge} className={styles.litEdge} />
        <path d={lowerEdge} className={styles.row} />
        {isFlooded && (
          <path
            d={`M${300 + index * 60} ${y + 4} h 60 M${620 + index * 40} ${y} h 80`}
            className={`${styles.shine} ${styles.shimmer}`}
            style={motionDelay(-index)}
          />
        )}
      </g>
    );
  });
}

// Saung kecil beratap ijuk di tengah sawah, tempat petani berteduh.
function FieldHut() {
  return (
    <g transform="translate(860 650)">
      <path
        d="M4 0 V -26 M52 0 V -26"
        className={styles.trunk}
        strokeWidth={4}
      />
      <rect x="-2" y="-14" width="60" height="5" className={styles.wood} />
      <path d="M-14 -24 L 28 -54 L 70 -24 Z" className={styles.thatch} />
      <path d="M28 -54 L 70 -24 L 28 -24 Z" className={styles.faceRight} />
    </g>
  );
}

// Orang-orangan sawah bercaping yang bergoyang pelan tertiup angin.
function Scarecrow() {
  return (
    <g transform="translate(330 642)">
      <g className={styles.sway} style={motion(3.5)}>
        <path
          d="M0 0 V -64 M-26 -46 H 26"
          className={styles.trunk}
          strokeWidth={4}
        />
        <path d="M-14 -50 H 14 L 10 -24 H -10 Z" className={styles.cloth} />
        <circle cy="-60" r="7" className={styles.wall} />
        <path d="M-20 -64 L 0 -80 L 20 -64 Z" className={styles.caping} />
        <path d="M0 -80 L 20 -64 L 0 -64 Z" className={styles.faceRight} />
      </g>
    </g>
  );
}

// Pendopo joglo: umpak batu, tiang kayu, atap penanggap yang melebar, atap brunjung yang menjulang
// di tengah, dan lampion yang menyala selepas senja.
function Joglo() {
  return (
    <g>
      <rect x="1158" y="660" width="304" height="10" className={styles.stone} />
      <rect x="1170" y="650" width="280" height="12" className={styles.stone} />
      <rect x="1170" y="650" width="280" height="3" className={styles.lit} />
      <rect x="1180" y="590" width="260" height="22" className={styles.shade} />
      {JOGLO_PILLARS_X.map((x) => (
        <g key={x}>
          <rect
            x={x - 4}
            y="586"
            width="8"
            height="64"
            className={styles.wood}
          />
          <rect
            x={x - 7}
            y="642"
            width="14"
            height="8"
            className={styles.rock}
          />
        </g>
      ))}
      <JogloRoof
        top={{ y: 552, halfWidth: 100 }}
        bottom={{ y: 594, halfWidth: 180 }}
        tileRowCount={3}
      />
      <JogloRoof
        top={{ y: 470, halfWidth: 36 }}
        bottom={{ y: 556, halfWidth: 74 }}
        tileRowCount={4}
      />
      {JOGLO_LANTERNS_X.map((x) => (
        <g key={x}>
          <path d={`M${x} 594 V 606`} className={styles.woodLine} />
          <circle cx={x} cy="616" r="16" className={styles.lampGlow} />
          <ellipse cx={x} cy="616" rx="8" ry="10" className={styles.cloth} />
          <ellipse cx={x} cy="616" rx="8" ry="10" className={styles.lamp} />
        </g>
      ))}
      <circle cx={JOGLO_CENTER_X} cy="612" r="16" className={styles.lampGlow} />
      <circle cx={JOGLO_CENTER_X} cy="612" r="7" className={styles.lamp} />
    </g>
  );
}

type RoofEdge = { y: number; halfWidth: number };
type JogloRoofProps = { top: RoofEdge; bottom: RoofEdge; tileRowCount: number };

/** Satu susun atap joglo berbentuk trapesium, dengan sisi terang-gelap dan baris genteng. */
function JogloRoof({ top, bottom, tileRowCount }: JogloRoofProps) {
  const center = JOGLO_CENTER_X;
  const half = (side: 1 | -1) =>
    `M${center} ${top.y} L ${center + side * top.halfWidth} ${top.y} L ${center + side * bottom.halfWidth} ${bottom.y} L ${center} ${bottom.y} Z`;
  return (
    <g>
      <path
        d={`M${center - bottom.halfWidth} ${bottom.y} L ${center - top.halfWidth} ${top.y} L ${center + top.halfWidth} ${top.y} L ${center + bottom.halfWidth} ${bottom.y} Z`}
        className={styles.roof}
      />
      <path d={half(-1)} className={styles.faceLeft} />
      <path d={half(1)} className={styles.faceRight} />
      {Array.from({ length: tileRowCount }, (_, index) => {
        const fraction = (index + 1) / (tileRowCount + 1);
        const y = top.y + (bottom.y - top.y) * fraction;
        const halfWidth =
          top.halfWidth + (bottom.halfWidth - top.halfWidth) * fraction;
        return (
          <path
            key={index}
            d={`M${center - halfWidth} ${y} H ${center + halfWidth}`}
            className={styles.roofLine}
          />
        );
      })}
      <path
        d={`M${center - top.halfWidth} ${top.y} H ${center + top.halfWidth}`}
        className={styles.roofLine}
      />
    </g>
  );
}
