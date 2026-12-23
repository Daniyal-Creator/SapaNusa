import {
  GROUND_TOP_Y,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  type Point,
  useSvgId,
} from "./scenery-parts";
import { Shrub } from "./scenery-plants";
import styles from "./scenery.module.css";

const GROUND_EDGE = `M0 ${GROUND_TOP_Y + 40} C 400 ${GROUND_TOP_Y - 30} 1200 ${GROUND_TOP_Y - 30} 1600 ${GROUND_TOP_Y + 40}`;

// Rumput di sepanjang tepi atas tanah lapang: gigi-gigi kecil yang mengikuti lengkung tepinya.
const FRINGE_STEP = 22;
const FRINGE_BLADE_HEIGHTS = [12, 7, 15, 9, 11, 6] as const;

const GRASS_TUFTS: readonly Point[] = [
  { x: 380, y: 780 },
  { x: 520, y: 860 },
  { x: 690, y: 800 },
  { x: 930, y: 870 },
  { x: 1080, y: 790 },
  { x: 1230, y: 850 },
  { x: 300, y: 880 },
  { x: 1360, y: 800 },
  { x: 820, y: 760 },
  { x: 460, y: 740 },
];

const PEBBLES = [
  { cx: 450, cy: 812, rx: 10, ry: 5 },
  { cx: 470, cy: 818, rx: 6, ry: 3 },
  { cx: 1010, cy: 846, rx: 12, ry: 6 },
  { cx: 1290, cy: 774, rx: 8, ry: 4 },
  { cx: 760, cy: 880, rx: 9, ry: 4 },
  { cx: 260, cy: 820, rx: 7, ry: 3 },
] as const;

const WILDFLOWERS = [
  { x: 410, y: 790, isAlt: false },
  { x: 640, y: 846, isAlt: true },
  { x: 1120, y: 812, isAlt: false },
  { x: 1260, y: 870, isAlt: true },
  { x: 880, y: 784, isAlt: true },
] as const;
const WILDFLOWER_PETALS = [0, 72, 144, 216, 288] as const;

/** Titik di lengkung tepi tanah (kurva Bezier kubik dari GROUND_EDGE) pada posisi x tertentu. */
function groundEdgeY(x: number): number {
  const t = x / SCENE_WIDTH;
  const inverse = 1 - t;
  const ends = GROUND_TOP_Y + 40;
  const controls = GROUND_TOP_Y - 30;
  return inverse ** 3 * ends + 3 * inverse * t * controls + t ** 3 * ends;
}

function buildGrassFringe(): string {
  const blades: string[] = [];
  for (let x = 0; x <= SCENE_WIDTH; x += FRINGE_STEP) {
    const y = groundEdgeY(x);
    const index = x / FRINGE_STEP;
    const lean = index % 2 === 0 ? 4 : -3;
    const bladeHeight =
      FRINGE_BLADE_HEIGHTS[index % FRINGE_BLADE_HEIGHTS.length];
    blades.push(
      `M${x - 6} ${y + 2} L ${x + lean} ${y - bladeHeight} L ${x + 6} ${y + 2} Z`,
    );
  }
  return blades.join(" ");
}

const GRASS_FRINGE = buildGrassFringe();

/** Tanah lapang tempat maskot berdiri, dengan semak berbunga di kedua sisinya. */
export function Clearing() {
  const groundId = useSvgId("ground");
  return (
    <>
      <defs>
        <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className={styles.groundTop} />
          <stop offset="1" className={styles.groundBottom} />
        </linearGradient>
      </defs>
      <path
        d="M0 640 C 120 610 250 650 330 720 C 360 760 300 830 0 860 Z"
        className={styles.near}
      />
      <path
        d="M1600 650 C 1480 620 1350 660 1270 730 C 1240 770 1300 830 1600 860 Z"
        className={styles.near}
      />
      <Shrub x={250} y={760} scale={0.9} />
      <Shrub x={1350} y={760} scale={0.8} />
      <path
        d={`${GROUND_EDGE} V ${SCENE_HEIGHT} H 0 Z`}
        fill={`url(#${groundId})`}
      />
      <path d={GRASS_FRINGE} className={styles.leaf} />
      <ellipse
        cx="560"
        cy="830"
        rx="260"
        ry="34"
        className={styles.groundShade}
      />
      <ellipse
        cx="1150"
        cy="790"
        rx="200"
        ry="22"
        className={styles.groundShade}
      />
      {PEBBLES.map((pebble) => (
        <ellipse
          key={`${pebble.cx}-${pebble.cy}`}
          {...pebble}
          className={styles.pebble}
        />
      ))}
      {GRASS_TUFTS.map(({ x, y }) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y} l -6 -18 l 9 12 l 3 -22 l 6 20 l 7 -16 l -2 20 Z`}
          className={styles.leaf}
        />
      ))}
      {WILDFLOWERS.map((flower) => (
        <Wildflower key={`${flower.x}-${flower.y}`} {...flower} />
      ))}
    </>
  );
}

function Wildflower({ x, y, isAlt }: Point & { isAlt: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0 V 16" className={styles.leafRib} />
      {WILDFLOWER_PETALS.map((angle) => (
        <circle
          key={angle}
          cx="0"
          cy="-5"
          r="4"
          transform={`rotate(${angle})`}
          className={isAlt ? styles.flowerAlt : styles.flower}
        />
      ))}
      <circle r="3" className={styles.ornament} />
    </g>
  );
}
