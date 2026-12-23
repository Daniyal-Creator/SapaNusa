import type { CssVariables } from "@/lib/css-variables";
import {
  CenteredBlock,
  ExtrudedEdge,
  IsoBlock,
  IsoFace,
  type IsoPoint,
  isoPath,
  project,
  TONES,
} from "./isometric";
import {
  CraterSmoke,
  GardenLamp,
  ISLAND_CENTER,
  LitWindow,
  WoodenDoor,
} from "./landmark-details";
import styles from "./landmarks.module.css";

const CENTER = { centerU: ISLAND_CENTER, centerV: ISLAND_CENTER };

const SATE_WING = { v: 18, width: 17, depth: 22, wallHeight: 13 };
const SATE_FAR_WING_U = 36;
const SATE_NEAR_WING_U = 3;
const SATE_SIDE_WINDOWS = [20.5, 27, 33.5] as const;
const SATE_WINDOW_SIZE = { width: 4.5, height: 6.5 };
const SATE_FLOOR_Z = 3;

export function GedungSateArt() {
  return (
    <>
      <IsoBlock
        u={1}
        v={10}
        width={54}
        depth={34}
        height={SATE_FLOOR_Z}
        tone={TONES.darkStone}
      />
      <GedungSateWing u={SATE_FAR_WING_U} />
      <GedungSateTower />
      <GedungSateWing u={SATE_NEAR_WING_U} />
    </>
  );
}

function GedungSateWing({ u }: { u: number }) {
  const { v, width, depth, wallHeight } = SATE_WING;
  return (
    <>
      <IsoBlock
        u={u}
        v={v}
        z={SATE_FLOOR_Z}
        width={width}
        depth={depth}
        height={wallHeight}
        tone={TONES.wall}
      />
      {[u + 7, u + 14].map((windowU) => (
        <LitWindow
          key={windowU}
          side="left"
          at={{ u: windowU, v, z: 6 }}
          {...SATE_WINDOW_SIZE}
        />
      ))}
      {SATE_SIDE_WINDOWS.map((windowV) => (
        <LitWindow
          key={windowV}
          side="right"
          at={{ u, v: windowV, z: 6 }}
          {...SATE_WINDOW_SIZE}
        />
      ))}
      <IsoBlock
        u={u - 2}
        v={v - 2}
        z={SATE_FLOOR_Z + wallHeight}
        width={width + 3}
        depth={depth + 4}
        height={9}
        insetU={4}
        insetV={11}
        tone={TONES.wood}
        courses={3}
      />
    </>
  );
}

const SATE_TOWER_CENTER = { centerU: ISLAND_CENTER, centerV: 25 };

function GedungSateTower() {
  return (
    <>
      <IsoBlock
        u={20}
        v={13}
        z={SATE_FLOOR_Z}
        width={16}
        depth={24}
        height={21}
        tone={TONES.wall}
      />
      <WoodenDoor
        side="left"
        at={{ u: 32.5, v: 13, z: SATE_FLOOR_Z }}
        width={9}
        height={11}
      />
      <LitWindow
        side="left"
        at={{ u: 31.5, v: 13, z: 16 }}
        width={7}
        height={5}
      />
      <IsoBlock
        u={18}
        v={11}
        z={24}
        width={20}
        depth={28}
        height={8}
        insetU={5}
        insetV={9}
        tone={TONES.wood}
        courses={2}
      />
      <CenteredBlock
        {...SATE_TOWER_CENTER}
        z={32}
        halfSize={5}
        height={5}
        tone={TONES.wall}
      />
      <CenteredBlock
        {...SATE_TOWER_CENTER}
        z={37}
        halfSize={7.5}
        height={8}
        inset={7}
        tone={TONES.wood}
        courses={2}
      />
      <SateSkewer at={{ u: ISLAND_CENTER, v: 25, z: 44 }} />
    </>
  );
}

const SATE_ORNAMENT_HEIGHTS = [-2.5, -5.5, -8.5, -11.5] as const;

/** Tusuk sate di puncak menara, ciri khas Gedung Sate. */
function SateSkewer({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`} className="stroke-heading">
      <path d="M0 1V-17" strokeWidth="1.5" strokeLinecap="round" />
      {SATE_ORNAMENT_HEIGHTS.map((height) => (
        <ellipse
          key={height}
          cy={height}
          rx="2.5"
          ry="1.5"
          strokeWidth="0.8"
          className="fill-gold"
        />
      ))}
    </g>
  );
}

// Garis punggung dan kaki gunung. Titik ganjil menjorok keluar sehingga lerengnya berlipat seperti gunung asli.
const MOUNTAIN_RIDGE: readonly IsoPoint[] = [
  { u: 44, v: 24, z: 25 },
  { u: 37, v: 22, z: 28 },
  { u: 30, v: 20, z: 26 },
  { u: 23, v: 20, z: 27 },
  { u: 17, v: 21, z: 25 },
  { u: 16, v: 27, z: 26 },
  { u: 17, v: 34, z: 24 },
];
const MOUNTAIN_FOOT: readonly IsoPoint[] = [
  { u: 54, v: 14, z: 0 },
  { u: 46, v: 5, z: 0 },
  { u: 34, v: 9, z: 0 },
  { u: 17, v: 3, z: 0 },
  { u: 5, v: 5, z: 0 },
  { u: 3, v: 22, z: 0 },
  { u: 5, v: 44, z: 0 },
];
/** Lipatan sebelum indeks ini menghadap kiri dan terkena cahaya. */
const MOUNTAIN_LIT_FOLDS = 4;
const MOUNTAIN_BACK: readonly IsoPoint[] = [
  { u: 30, v: 38, z: 25 },
  { u: 42, v: 32, z: 26 },
];
const CRATER: readonly IsoPoint[] = [
  { u: 40, v: 26, z: 26 },
  { u: 30, v: 23, z: 25 },
  { u: 20, v: 24, z: 25 },
  { u: 20, v: 31, z: 24 },
  { u: 30, v: 34, z: 24 },
  { u: 39, v: 30, z: 25 },
];
const PINE_TREES: readonly IsoPoint[] = [
  { u: 51, v: 6, z: 0 },
  { u: 36, v: 3, z: 0 },
  { u: 27, v: 2, z: 0 },
  { u: 1, v: 36, z: 0 },
  { u: 1, v: 26, z: 0 },
  { u: 17, v: 1, z: 0 },
];

function getMountainFoldClass(fold: number): string {
  const isRaised = fold % 2 === 0;
  if (fold < MOUNTAIN_LIT_FOLDS) {
    return isRaised ? "fill-paddy" : "fill-paddy/75";
  }
  return isRaised ? "fill-success" : "fill-teal-dark/45";
}

export function TangkubanPerahuArt() {
  return (
    <>
      <path
        d={isoPath([...MOUNTAIN_FOOT, ...MOUNTAIN_BACK])}
        className="fill-success"
      />
      <g strokeWidth="0.7" strokeLinejoin="round" className="stroke-heading/30">
        {MOUNTAIN_RIDGE.slice(1).map((ridgePoint, fold) => (
          <path
            key={fold}
            d={isoPath([
              MOUNTAIN_RIDGE[fold],
              ridgePoint,
              MOUNTAIN_FOOT[fold + 1],
              MOUNTAIN_FOOT[fold],
            ])}
            className={getMountainFoldClass(fold)}
          />
        ))}
      </g>
      <g strokeWidth="1.3" strokeLinejoin="round" className="stroke-heading">
        <path
          d={isoPath([...MOUNTAIN_RIDGE, ...MOUNTAIN_BACK])}
          className="fill-highlight"
        />
        <path d={isoPath(CRATER)} strokeWidth="0.9" className="fill-map-dark" />
        <path
          d={isoPath(
            [
              MOUNTAIN_RIDGE[0],
              ...MOUNTAIN_FOOT,
              MOUNTAIN_RIDGE[MOUNTAIN_RIDGE.length - 1],
            ],
            false,
          )}
          fill="none"
        />
      </g>
      <CraterSmoke at={{ u: 29, v: 28, z: 26 }} />
      {PINE_TREES.map((at) => (
        <PineTree key={`${at.u}-${at.v}`} at={at} />
      ))}
    </>
  );
}

function PineTree({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0V-4" strokeWidth="1.6" className="stroke-heading" />
      <g className={styles.sway}>
        <path
          d="M-4.5-3L0-9L4.5-3ZM-3.5-7L0-13L3.5-7Z"
          strokeWidth="0.9"
          strokeLinejoin="round"
          className="fill-success stroke-heading"
        />
        <path
          d="M-3.3-3.5L-.3-7.5V-3.5ZM-2.4-7.5L-.3-11V-7.5Z"
          className="fill-paddy"
        />
      </g>
    </g>
  );
}

const ANGKLUNG_FRAME_V = 25;
const ANGKLUNG_FRAME_HEIGHT = 44;
const ANGKLUNG_POST_SIZE = 3;
// Tabung makin pendek ke kanan, seperti susunan nada angklung.
const ANGKLUNG_TUBES = [
  { x: 5, length: 32, width: 10 },
  { x: 18, length: 25, width: 8.5 },
  { x: 29.5, length: 19, width: 7.5 },
] as const;
const ANGKLUNG_RATTLE_STEP_SECONDS = 0.12;

export function AngklungArt() {
  const beam = {
    v: ANGKLUNG_FRAME_V,
    depth: ANGKLUNG_POST_SIZE,
    height: ANGKLUNG_POST_SIZE,
    tone: TONES.wood,
  };
  const post = {
    ...beam,
    z: 6,
    width: ANGKLUNG_POST_SIZE,
    height: ANGKLUNG_FRAME_HEIGHT,
  };
  return (
    <>
      <IsoBlock
        u={3}
        v={16}
        width={50}
        depth={22}
        height={3}
        tone={TONES.darkStone}
      />
      <IsoBlock
        u={5}
        v={22}
        z={3}
        width={46}
        depth={9}
        height={4}
        tone={TONES.wood}
      />
      <IsoBlock {...post} u={47} />
      <IsoBlock {...beam} u={4} z={44} width={48} />
      <IsoFace side="left" origin={{ u: 47, v: ANGKLUNG_FRAME_V, z: 43 }}>
        {ANGKLUNG_TUBES.map((tube, index) => (
          <BambooTube
            key={tube.x}
            {...tube}
            delaySeconds={index * ANGKLUNG_RATTLE_STEP_SECONDS}
          />
        ))}
      </IsoFace>
      <IsoBlock {...beam} u={4} z={8} width={48} />
      <IsoBlock {...post} u={6} />
    </>
  );
}

type BambooTubeProps = {
  x: number;
  length: number;
  width: number;
  delaySeconds: number;
};

/** Tabung bambu dengan sisi terang di kiri, sisi teduh di kanan, dan ruas di tengah. */
function BambooTube({ x, length, width, delaySeconds }: BambooTubeProps) {
  const delay: CssVariables = { "--delay": `${delaySeconds}s` };
  return (
    <g transform={`translate(${x} 0)`}>
      <g className={styles.rattle} style={delay}>
        <path
          d={`M0 0V${length}Q${width / 2} ${length + 3} ${width} ${length}V9Q${width} 5 ${width * 0.6} 0Z`}
          strokeWidth="1.2"
          strokeLinejoin="round"
          className="fill-gold stroke-heading"
        />
        <path
          d={`M${width * 0.65} 2V${length + 1.2}Q${width * 0.85} ${length + 0.8} ${width - 0.6} ${length - 0.3}V9Q${width - 0.6} 5 ${width * 0.65} 2Z`}
          className="fill-accent-brown/75"
        />
        <path
          d={`M${width * 0.25} 2V${length}`}
          strokeWidth="1.4"
          strokeLinecap="round"
          className="stroke-page/80"
        />
        <path
          d={`M0 ${length * 0.45}Q${width / 2} ${length * 0.45 + 2} ${width} ${length * 0.45}M0 ${length * 0.8}Q${width / 2} ${length * 0.8 + 2} ${width} ${length * 0.8}`}
          fill="none"
          strokeWidth="1"
          className="stroke-primary"
        />
      </g>
    </g>
  );
}

const STILT_HEIGHT = 7;
const STILTS: readonly { u: number; v: number }[] = [
  { u: 45, v: 10 },
  { u: 8, v: 42 },
  { u: 27, v: 10 },
  { u: 8, v: 26 },
  { u: 8, v: 10 },
];
const HOUSE_ROOF_Z = 22;

export function JulangNgapakArt() {
  return (
    <>
      {STILTS.map((stilt) => (
        <IsoBlock
          key={`${stilt.u}-${stilt.v}`}
          {...stilt}
          width={3}
          depth={3}
          height={STILT_HEIGHT}
          tone={TONES.wood}
        />
      ))}
      <IsoBlock
        u={6}
        v={8}
        z={STILT_HEIGHT}
        width={44}
        depth={40}
        height={2}
        tone={TONES.darkStone}
      />
      <IsoBlock
        u={9}
        v={12}
        z={9}
        width={38}
        depth={32}
        height={14}
        tone={TONES.paleStone}
        courses={5}
      />
      <WoodenDoor
        side="left"
        at={{ u: 33, v: 12, z: 9 }}
        width={9}
        height={11}
      />
      <LitWindow
        side="left"
        at={{ u: 44, v: 12, z: 12 }}
        width={7}
        height={7}
      />
      <LitWindow
        side="left"
        at={{ u: 20, v: 12, z: 12 }}
        width={7}
        height={7}
      />
      <LitWindow
        side="right"
        at={{ u: 9, v: 24, z: 12 }}
        width={8}
        height={7}
      />
      <HouseSteps />
      <JulangNgapakRoof />
    </>
  );
}

function HouseSteps() {
  return [2, 1, 0].map((step) => (
    <IsoBlock
      key={step}
      u={24.5}
      v={1 + step * 2.4}
      z={step * 2.4}
      width={8}
      depth={2.4}
      height={2.4}
      tone={TONES.wood}
    />
  ));
}

/** Atap julang ngapak: sayap landai di kedua sisi, atap curam di tengah, dan cagak gunting di ujungnya. */
function JulangNgapakRoof() {
  return (
    <>
      <IsoBlock
        u={3}
        v={0}
        z={HOUSE_ROOF_Z}
        width={50}
        depth={56}
        height={5}
        insetU={1}
        insetV={14}
        tone={TONES.wood}
        courses={2}
      />
      <CrossedHorns at={{ u: 49, v: ISLAND_CENTER, z: HOUSE_ROOF_Z + 22 }} />
      <IsoBlock
        u={4}
        v={14}
        z={HOUSE_ROOF_Z + 5}
        width={48}
        depth={28}
        height={18}
        insetU={3}
        insetV={13.5}
        tone={TONES.wood}
        courses={5}
      />
      <CrossedHorns at={{ u: 7, v: ISLAND_CENTER, z: HOUSE_ROOF_Z + 22 }} />
    </>
  );
}

/** Cagak gunting: dua bilah bersilang di ujung bubungan rumah Sunda. */
export function CrossedHorns({ at }: { at: IsoPoint }) {
  const { x, y } = project(at);
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
      <path
        d="M-3 3L4-8M3 3L-4-8"
        strokeWidth="3.2"
        className="stroke-heading"
      />
      <path d="M-3 3L4-8M3 3L-4-8" strokeWidth="1.3" className="stroke-gold" />
    </g>
  );
}

const KUJANG_PEDESTAL = [
  { z: 0, halfSize: 19, height: 3, tone: TONES.darkStone },
  { z: 3, halfSize: 14, height: 3, tone: TONES.paleStone },
  { z: 6, halfSize: 9, height: 5, tone: TONES.stone },
] as const;
const KUJANG_ORIGIN: IsoPoint = { u: 43, v: 26, z: 11 };
const KUJANG_THICKNESS = 4;
// Bilah kujang tampak depan pada bidang selebar 32 satuan.
const KUJANG_BLADE =
  "M12 0L11-10Q5-12 6-18L2-19L6-23Q3-38 14-47Q21-53 30-55Q25-49 26-43Q30-38 27-30Q26-24 28-20Q24-12 18-10L19 0Z";

export function KujangArt() {
  return (
    <>
      <GardenLamp at={{ u: 50, v: 24, z: 0 }} />
      <GardenLamp at={{ u: 24, v: 50, z: 0 }} />
      {KUJANG_PEDESTAL.map((tier) => (
        <CenteredBlock key={tier.z} {...CENTER} inset={0.8} {...tier} />
      ))}
      <ExtrudedEdge
        pathData={KUJANG_BLADE}
        origin={KUJANG_ORIGIN}
        thickness={KUJANG_THICKNESS}
        edgeClassName="fill-map-dark"
      />
      <IsoFace side="left" origin={KUJANG_ORIGIN}>
        <KujangFace />
      </IsoFace>
    </>
  );
}

function KujangFace() {
  return (
    <>
      <path
        d={KUJANG_BLADE}
        strokeWidth="1.3"
        strokeLinejoin="round"
        className="fill-gold stroke-heading"
      />
      <path
        d="M29-54.5Q24.5-49 25.5-43Q29-38 26.5-30Q25.5-24 27.2-20Q23.5-13 17-11Q21-20 19-30Q17-44 29-54.5Z"
        className="fill-map-mid"
      />
      <path
        d="M7.5-24Q5.5-38 16-47"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="stroke-page"
      />
      <path d="M12 0L11-10H18L19 0Z" className="fill-primary" />
      <path
        d="M11.7-3H18.7M11.3-6.5H18.3"
        strokeWidth="1.2"
        className="stroke-gold"
      />
      <g className={`fill-heading ${styles.twinkle}`}>
        <circle cx="13" cy="-18" r="1.6" />
        <circle cx="12.5" cy="-25" r="1.6" />
        <circle cx="13" cy="-32" r="1.6" />
        <circle cx="15.5" cy="-39" r="1.6" />
      </g>
    </>
  );
}
