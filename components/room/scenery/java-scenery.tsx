import type { TimeOfDay } from "@/lib/game/time-of-day";
import {
  BananaPlant,
  Birds,
  Clearing,
  Clouds,
  Mist,
  motionDelay,
  PalmTree,
  Sky,
  Smoke,
  TreeLine,
} from "./scenery-parts";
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

const PRAMBANAN_TEMPLES = [
  { x: 1318, scale: 0.7 },
  { x: 1452, scale: 0.75 },
  { x: 1385, scale: 1.15 },
] as const;
const TEMPLE_BASE_Y = 508;

const TERRACES = [
  { y: 600, isFlooded: true },
  { y: 628, isFlooded: false },
  { y: 656, isFlooded: true },
  { y: 684, isFlooded: false },
] as const;

const JOGLO_PILLARS_X = [1196, 1240, 1290, 1340, 1390, 1424] as const;

function candiPath(centerX: number, baseY: number, scale: number): string {
  const right = CANDI_PROFILE.map(
    ([width, height]) => `${centerX + width * scale} ${baseY + height * scale}`,
  );
  const left = [...CANDI_PROFILE]
    .reverse()
    .map(
      ([width, height]) =>
        `${centerX - width * scale} ${baseY + height * scale}`,
    );
  return `M${right.join(" L")} L${left.join(" L")} Z`;
}

// Jawa: Merapi yang berasap, candi Prambanan di kejauhan, sawah bertingkat, pendopo joglo, dan kelapa.
export function JavaScenery({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  return (
    <>
      <Sky timeOfDay={timeOfDay} />
      <Clouds />
      <path
        d="M0 470 L110 440 L230 462 L360 420 L470 450 L560 430 L1040 430 L1150 455 L1260 418 L1380 446 L1490 425 L1600 450 V900 H0 Z"
        className={styles.far}
      />
      <path
        d={`M420 560 C 560 470 660 330 760 ${CRATER.y + 14} L 785 ${CRATER.y} L 815 ${CRATER.y + 4} L 842 ${CRATER.y + 16} C 950 330 1060 470 1200 560 Z`}
        className={styles.mountain}
      />
      <path
        d="M790 214 C 770 300 720 390 650 470 M812 214 C 830 320 870 400 930 480 M800 230 C 800 320 790 400 780 480"
        className={styles.ridge}
      />
      <Smoke x={CRATER.x} y={CRATER.y - 10} />
      <Birds />
      <Mist y={470} durationSeconds={18} />
      <path
        d="M0 520 C 150 478 300 502 450 488 S 700 520 850 506 S 1150 474 1300 492 S 1500 510 1600 496 V900 H0 Z"
        className={styles.mid}
      />
      {PRAMBANAN_TEMPLES.map((temple) => (
        <path
          key={temple.x}
          d={candiPath(temple.x, TEMPLE_BASE_Y, temple.scale)}
          className={styles.stone}
        />
      ))}
      <TreeLine startX={-20} endX={1240} baseY={522} radius={16} />
      <Mist y={540} durationSeconds={24} />
      <path
        d="M0 586 C 250 548 500 572 800 560 S 1300 546 1600 574 V900 H0 Z"
        className={styles.hill}
      />
      <TreeLine startX={1080} endX={1640} baseY={580} radius={22} />
      <RiceTerraces />
      <Joglo />
      <PalmTree x={1110} y={668} height={190} lean={22} swaySeconds={5} />
      <PalmTree x={1530} y={690} height={230} lean={-28} swaySeconds={6} />
      <PalmTree x={150} y={660} height={200} lean={26} swaySeconds={5.5} />
      <Clearing />
      <BananaPlant x={40} y={900} height={120} lean={30} swaySeconds={4} />
      <BananaPlant x={1570} y={900} height={110} lean={-30} swaySeconds={4.5} />
    </>
  );
}

function RiceTerraces() {
  return TERRACES.map(({ y, isFlooded }, index) => (
    <g key={y}>
      <path
        d={`M-20 ${y + 6} C 400 ${y - 22} 700 ${y - 6} 1060 ${y - 18} C 1110 ${y - 18} 1110 ${y + 22} 1060 ${y + 22} C 700 ${y + 12} 400 ${y + 4} -20 ${y + 34} Z`}
        className={isFlooded ? styles.water : styles.hill}
      />
      <path
        d={`M-20 ${y + 34} C 400 ${y + 4} 700 ${y + 12} 1060 ${y + 22}`}
        className={styles.row}
      />
      {isFlooded && (
        <path
          d={`M${300 + index * 60} ${y + 4} h 60 M${620 + index * 40} ${y} h 80`}
          className={`${styles.shine} ${styles.shimmer}`}
          style={motionDelay(-index)}
        />
      )}
    </g>
  ));
}

// Pendopo joglo: atap brunjung yang menjulang di tengah, atap penanggap melebar, dan tiang kayu.
function Joglo() {
  return (
    <g>
      <rect x="1170" y="650" width="280" height="16" className={styles.stone} />
      {JOGLO_PILLARS_X.map((x) => (
        <rect
          key={x}
          x={x - 4}
          y="586"
          width="8"
          height="66"
          className={styles.wood}
        />
      ))}
      <path
        d="M1130 594 L1210 552 L1410 552 L1490 594 Z"
        className={styles.roof}
      />
      <path
        d="M1236 556 L1274 470 L1346 470 L1384 556 Z"
        className={styles.roof}
      />
      <path d="M1268 472 L1352 472" className={styles.roofLine} />
      <path
        d="M1150 588 L1470 588 M1214 556 L1406 556"
        className={styles.roofLine}
      />
      <circle cx="1310" cy="612" r="26" className={styles.lampGlow} />
      <circle cx="1310" cy="612" r="7" className={styles.lamp} />
    </g>
  );
}
