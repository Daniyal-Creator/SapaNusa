import { motion, type Point } from "./scenery-parts";
import styles from "./scenery.module.css";

type PlantProps = Point & {
  height: number;
  /** Ke kanan bila positif, ke kiri bila negatif. */
  lean: number;
  swaySeconds: number;
};

// Pelepah kelapa digambar mendatar ke kanan lalu diputar; sisi kiri memakai pelepah yang dicerminkan,
// jadi semua pelepah tetap melengkung ke bawah. Tepi bawahnya bergerigi seperti anak daun yang menjuntai.
const FROND_LENGTH = 130;
const FROND_LIFT = 26;
const FROND_DROOP = 60;
const FROND_WIDTH = 13;
const FROND_STEPS = 22;
const FROND_TOOTH_LENGTH = 2.2;
const FROND_TOOTH_LEAN = 6;
// Sudut pelepah di satu sisi pohon (derajat dari arah mendatar, negatif = ke atas).
const FROND_ANGLES = [-70, -38, -8, 28] as const;
const COCONUT_OFFSETS = [
  { dx: -8, dy: 10 },
  { dx: 6, dy: 12 },
  { dx: -1, dy: 18 },
] as const;

function quadraticPoint(t: number, control: Point, end: Point): Point {
  const inverse = 1 - t;
  return {
    x: 2 * inverse * t * control.x + t * t * end.x,
    y: 2 * inverse * t * control.y + t * t * end.y,
  };
}

function buildFrond() {
  const control = { x: FROND_LENGTH * 0.5, y: -FROND_LIFT };
  const end = { x: FROND_LENGTH, y: FROND_DROOP };
  const upper: string[] = [];
  const lower: string[] = [];

  for (let step = 0; step <= FROND_STEPS; step++) {
    const t = step / FROND_STEPS;
    const point = quadraticPoint(t, control, end);
    const ahead = quadraticPoint(Math.min(t + 0.01, 1), control, end);
    const heading = Math.atan2(ahead.y - point.y, ahead.x - point.x);
    // Garis tegak lurus tulang daun, mengarah ke sisi bawah pelepah.
    const normal = { x: -Math.sin(heading), y: Math.cos(heading) };
    // Pelepah paling lebar di tengah dan meruncing di pangkal serta ujungnya.
    const width = FROND_WIDTH * Math.sin(Math.PI * t);
    upper.push(
      `${point.x - normal.x * width * 0.5} ${point.y - normal.y * width * 0.5}`,
    );
    const isTooth = step % 2 === 1;
    const reach = isTooth ? width * FROND_TOOTH_LENGTH : width * 0.3;
    const forward = isTooth ? FROND_TOOTH_LEAN : 0;
    lower.push(
      `${point.x + normal.x * reach + Math.cos(heading) * forward} ${point.y + normal.y * reach + Math.sin(heading) * forward}`,
    );
  }

  return {
    blade: `M${upper.join(" L")} L${lower.reverse().join(" L")} Z`,
    rib: `M0 0 Q ${control.x} ${control.y} ${end.x} ${end.y}`,
  };
}

const FROND = buildFrond();

export function PalmTree({ x, y, height, lean, swaySeconds }: PlantProps) {
  const top = { x: x + lean, y: y - height };
  const trunk = `M${x} ${y} Q ${x + lean * 0.2} ${y - height * 0.6} ${top.x} ${top.y}`;
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 2)}>
      <path d={trunk} className={styles.trunk} strokeWidth={11} />
      <path d={trunk} className={styles.trunkRings} strokeWidth={11} />
      {([-1, 1] as const).map((side) =>
        FROND_ANGLES.map((angle, index) => (
          <g
            key={`${side}-${angle}`}
            transform={`translate(${top.x} ${top.y}) scale(${side} 1) rotate(${angle})`}
          >
            <path
              d={FROND.blade}
              className={
                (index + (side > 0 ? 1 : 0)) % 2 === 0
                  ? styles.leafDark
                  : styles.leaf
              }
            />
            <path d={FROND.rib} className={styles.frondRib} />
          </g>
        )),
      )}
      {COCONUT_OFFSETS.map(({ dx, dy }) => (
        <circle
          key={dx}
          cx={top.x + dx}
          cy={top.y + dy}
          r={7}
          className={styles.coconut}
        />
      ))}
    </g>
  );
}

// Daun pisang dibelah tulang daunnya: separuh atas lebih terang dari separuh bawah.
const BANANA_LEAF_ANGLES = [-75, -45, -15, 15] as const;
const BANANA_LEAF_UPPER =
  "M0 0 C 40 -50 140 -70 214 -42 C 140 -40 70 -26 0 0 Z";
const BANANA_LEAF_LOWER = "M0 0 C 70 -26 140 -40 214 -42 C 150 -14 70 -4 0 0 Z";
// Sobekan khas daun pisang, berupa celah tipis di tepi bawah.
const BANANA_LEAF_TEARS =
  "M96 -24 L 112 -6 M140 -32 L 160 -14 M176 -38 L 194 -24";

export function BananaPlant({ x, y, height, lean, swaySeconds }: PlantProps) {
  const direction = Math.sign(lean) || 1;
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 3)}>
      <path
        d={`M${x} ${y} L ${x + lean} ${y - height}`}
        className={styles.trunk}
        strokeWidth={16}
      />
      {BANANA_LEAF_ANGLES.map((angle, index) => (
        <g
          key={angle}
          transform={`translate(${x + lean} ${y - height + index * 18}) scale(${direction} 1) rotate(${angle})`}
        >
          <path d={BANANA_LEAF_LOWER} className={styles.leafDark} />
          <path d={BANANA_LEAF_UPPER} className={styles.leaf} />
          <path d={BANANA_LEAF_TEARS} className={styles.leafTear} />
          <path d="M0 0 C 70 -26 140 -40 212 -42" className={styles.leafRib} />
        </g>
      ))}
    </g>
  );
}

const BAMBOO_STALK_OFFSETS = [-40, -22, -6, 10, 26, 42] as const;
const BAMBOO_NODE_FRACTIONS = [0.18, 0.32, 0.46, 0.6, 0.72, 0.84] as const;
// Ranting berdaun tumbuh dari ruas bagian atas; setiap ranting berupa beberapa daun sempit yang menyebar.
const BAMBOO_SPRAY_FRACTIONS = [0.6, 0.72, 0.84, 1] as const;
const BAMBOO_SPRAY_ANGLES = [-30, -5, 20, 45] as const;
const BAMBOO_LEAF = "M0 0 C 12 -6 34 -6 50 0 C 34 5 12 5 0 0 Z";

export function BambooClump({ x, y, height, lean, swaySeconds }: PlantProps) {
  return (
    <g className={styles.sway} style={motion(swaySeconds, -swaySeconds / 4)}>
      {BAMBOO_STALK_OFFSETS.map((offset, index) => {
        const stalkHeight = height - Math.abs(offset) * 2.4;
        const stalkLean = lean * (1 + index * 0.15);
        const top = { x: x + offset + stalkLean, y: y - stalkHeight };
        const stalk = `M${x + offset} ${y} Q ${x + offset} ${y - stalkHeight * 0.5} ${top.x} ${top.y}`;
        // Ranting di sisi kiri dan kanan bergantian, mengikuti condongnya batang.
        const pointAt = (fraction: number) => ({
          x: x + offset + stalkLean * fraction * fraction,
          y: y - stalkHeight * fraction,
        });
        return (
          <g key={offset}>
            <path d={stalk} className={styles.bambooStalk} />
            <path
              d={stalk}
              className={styles.bambooShine}
              transform="translate(-2 0)"
            />
            {BAMBOO_NODE_FRACTIONS.map((fraction) => {
              const node = pointAt(fraction);
              return (
                <path
                  key={fraction}
                  d={`M${node.x - 6} ${node.y} h 12`}
                  className={styles.bambooNode}
                />
              );
            })}
            {BAMBOO_SPRAY_FRACTIONS.map((fraction, sprayIndex) => {
              const node = pointAt(fraction);
              const side = (sprayIndex + index) % 2 === 0 ? 1 : -1;
              return (
                <g
                  key={fraction}
                  transform={`translate(${node.x} ${node.y}) scale(${side} 1)`}
                >
                  {BAMBOO_SPRAY_ANGLES.map((angle) => (
                    <path
                      key={angle}
                      d={BAMBOO_LEAF}
                      transform={`rotate(${angle})`}
                      className={angle > 10 ? styles.leafDark : styles.leaf}
                    />
                  ))}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

type TreeLineProps = {
  startX: number;
  endX: number;
  baseY: number;
  radius: number;
};

// Deretan pohon di kejauhan; ukuran berselang-seling dan sesekali pohon cemara yang runcing,
// supaya tidak tampak seperti pola.
const TREE_SIZE_PATTERN = [1, 0.7, 0.9, 0.6, 1.1, 0.8, 0.95] as const;
const CONIFER_EVERY = 5;

export function TreeLine({ startX, endX, baseY, radius }: TreeLineProps) {
  const spacing = radius * 1.25;
  const count = Math.floor((endX - startX) / spacing);
  return (
    <g>
      <rect
        x={startX}
        y={baseY - radius * 0.4}
        width={endX - startX}
        height={radius * 0.8}
        className={styles.treeLineFill}
      />
      {Array.from({ length: count }, (_, index) => {
        const size = TREE_SIZE_PATTERN[index % TREE_SIZE_PATTERN.length];
        const treeRadius = radius * size;
        const center = {
          x: startX + index * spacing,
          y: baseY - treeRadius * 0.6,
        };
        return index % CONIFER_EVERY === CONIFER_EVERY - 1 ? (
          <Conifer key={index} center={center} radius={treeRadius} />
        ) : (
          <RoundTree key={index} center={center} radius={treeRadius} />
        );
      })}
    </g>
  );
}

type TreeProps = { center: Point; radius: number };

function RoundTree({ center, radius }: TreeProps) {
  return (
    <g>
      <circle
        cx={center.x}
        cy={center.y}
        r={radius}
        className={styles.treeLineFill}
      />
      <circle
        cx={center.x + radius * 0.55}
        cy={center.y + radius * 0.25}
        r={radius * 0.7}
        className={styles.treeLineFill}
      />
      <circle
        cx={center.x - radius * 0.2}
        cy={center.y - radius * 0.35}
        r={radius * 0.5}
        className={styles.litSoft}
      />
    </g>
  );
}

function Conifer({ center, radius }: TreeProps) {
  const tipY = center.y - radius * 2.2;
  const baseY = center.y + radius;
  return (
    <g>
      <path
        d={`M${center.x} ${tipY} L ${center.x + radius * 0.8} ${baseY} L ${center.x - radius * 0.8} ${baseY} Z`}
        className={styles.treeLineFill}
      />
      <path
        d={`M${center.x} ${tipY} L ${center.x + radius * 0.8} ${baseY} L ${center.x} ${baseY} Z`}
        className={styles.faceRight}
      />
    </g>
  );
}

type ShrubProps = Point & { scale: number };

// Semak di tepi lapangan: gumpalan daun terang dan gelap, tanpa bunga.
const SHRUB_CLUMPS = [
  { cx: -40, cy: -30, r: 44, isDark: true },
  { cx: 30, cy: -36, r: 50, isDark: true },
  { cx: -10, cy: -62, r: 46, isDark: false },
  { cx: 52, cy: -70, r: 34, isDark: false },
  { cx: -58, cy: -60, r: 30, isDark: false },
] as const;

export function Shrub({ x, y, scale }: ShrubProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {SHRUB_CLUMPS.map(({ isDark, ...clump }) => (
        <circle
          key={`${clump.cx}-${clump.cy}`}
          {...clump}
          className={isDark ? styles.leafDark : styles.leaf}
        />
      ))}
    </g>
  );
}
