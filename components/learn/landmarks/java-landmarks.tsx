import {
  CenteredBlock,
  ExtrudedEdge,
  IsoBlock,
  IsoFace,
  type IsoPoint,
  TONES,
} from "./isometric";
import {
  GardenLamp,
  GoldFinial,
  ISLAND_CENTER,
  LitWindow,
  Niche,
  Stupa,
  WoodenDoor,
} from "./landmark-details";
import styles from "./landmarks.module.css";

const CENTER = { centerU: ISLAND_CENTER, centerV: ISLAND_CENTER };

function centerAt(z: number): IsoPoint {
  return { u: ISLAND_CENTER, v: ISLAND_CENTER, z };
}

const BOROBUDUR_TERRACES = [
  { z: 0, halfSize: 25, height: 7, tone: TONES.darkStone },
  { z: 7, halfSize: 20, height: 7, tone: TONES.stone },
  { z: 14, halfSize: 15, height: 6, tone: TONES.paleStone },
  { z: 20, halfSize: 9.5, height: 3, tone: TONES.stone },
] as const;
// Ceruk per teras: posisi sepanjang dinding, melewati tangga di tengah sisi kiri.
const BOROBUDUR_NICHES = [
  { wall: 8, z: 8.5, left: [12, 18.5, 38, 44.5], right: [13, 21, 29, 37, 45] },
  { wall: 13, z: 15, left: [17, 39.5], right: [18, 25, 32, 39] },
] as const;
const NICHE_SIZE = { width: 3.4, height: 4 };
const STAIR_COUNT = 9;
const STAIR = {
  u: 24,
  width: 8,
  startV: -1.5,
  run: 1.6,
  rise: 2.2,
  outlineWidth: 0.45,
};
// Diurutkan dari yang paling jauh supaya stupa depan menutupi stupa belakang.
const SMALL_STUPAS: readonly IsoPoint[] = [
  { u: 40, v: 40, z: 20 },
  { u: 40, v: 16, z: 20 },
  { u: 16, v: 40, z: 20 },
];

export function BorobudurArt() {
  return (
    <>
      {BOROBUDUR_TERRACES.map((terrace) => (
        <CenteredBlock key={terrace.z} {...CENTER} inset={0.8} {...terrace} />
      ))}
      {BOROBUDUR_NICHES.map(({ wall, z, left, right }) => (
        <g key={wall}>
          {left.map((u) => (
            <Niche key={u} side="left" at={{ u, v: wall, z }} {...NICHE_SIZE} />
          ))}
          {right.map((v) => (
            <Niche
              key={v}
              side="right"
              at={{ u: wall, v, z }}
              {...NICHE_SIZE}
            />
          ))}
        </g>
      ))}
      <BorobudurStairs />
      {SMALL_STUPAS.map((at) => (
        <Stupa key={`${at.u}-${at.v}`} at={at} scale={0.55} />
      ))}
      <Stupa at={centerAt(22)} scale={1.4} />
      <Stupa at={{ u: 16, v: 16, z: 20 }} scale={0.55} />
    </>
  );
}

function BorobudurStairs() {
  return Array.from({ length: STAIR_COUNT }, (_, index) => {
    const step = STAIR_COUNT - 1 - index;
    return (
      <IsoBlock
        key={step}
        u={STAIR.u}
        v={STAIR.startV + step * STAIR.run}
        z={step * STAIR.rise}
        width={STAIR.width}
        depth={STAIR.run}
        height={STAIR.rise}
        tone={TONES.wall}
        outlineWidth={STAIR.outlineWidth}
      />
    );
  });
}

const TEMPLE_ROOF_TIERS = 5;

type PrambananTempleProps = {
  centerU: number;
  centerV: number;
  /** Setengah lebar kaki candi; bagian lain mengikuti ukurannya. */
  size: number;
};

export function PrambananArt() {
  return (
    <>
      <PrambananTemple centerU={45} centerV={11} size={8.5} />
      <PrambananTemple centerU={11} centerV={45} size={8.5} />
      <PrambananTemple
        centerU={ISLAND_CENTER}
        centerV={ISLAND_CENTER}
        size={16}
      />
    </>
  );
}

function PrambananTemple({ centerU, centerV, size }: PrambananTempleProps) {
  const center = { centerU, centerV };
  const baseHeight = size * 0.32;
  const bodyHalfSize = size * 0.7;
  const bodyHeight = size * 0.8;
  const roofZ = baseHeight + bodyHeight;
  const tierHeight = size * 0.33;
  const doorWidth = size * 0.45;

  return (
    <>
      <CenteredBlock
        {...center}
        halfSize={size}
        height={baseHeight}
        inset={size * 0.08}
        tone={TONES.darkStone}
      />
      <CenteredBlock
        {...center}
        z={baseHeight}
        halfSize={bodyHalfSize}
        height={bodyHeight}
        tone={TONES.stone}
        courses={2}
      />
      <Niche
        side="left"
        at={{
          u: centerU + doorWidth / 2,
          v: centerV - bodyHalfSize,
          z: baseHeight,
        }}
        width={doorWidth}
        height={bodyHeight * 0.75}
      />
      <Niche
        side="right"
        at={{
          u: centerU - bodyHalfSize,
          v: centerV - doorWidth / 2,
          z: baseHeight,
        }}
        width={doorWidth}
        height={bodyHeight * 0.75}
      />
      {Array.from({ length: TEMPLE_ROOF_TIERS }, (_, tier) => {
        const halfSize = size * (0.8 - tier * 0.14);
        const z = roofZ + tier * tierHeight;
        return (
          <g key={tier}>
            <CenteredBlock
              {...center}
              z={z}
              halfSize={halfSize}
              height={tierHeight}
              inset={size * 0.07}
              tone={tier % 2 === 0 ? TONES.darkStone : TONES.stone}
            />
            <TierPinnacles
              {...center}
              z={z + tierHeight * 0.6}
              halfSize={halfSize}
              scale={size * 0.017}
            />
          </g>
        );
      })}
      <Stupa
        at={{
          u: centerU,
          v: centerV,
          z: roofZ + TEMPLE_ROOF_TIERS * tierHeight,
        }}
        scale={size * 0.036}
      />
    </>
  );
}

type TierPinnaclesProps = {
  centerU: number;
  centerV: number;
  z: number;
  halfSize: number;
  scale: number;
};

/** Ratna kecil di sudut tiap tingkat atap, ciri khas siluet Prambanan. */
function TierPinnacles({
  centerU,
  centerV,
  z,
  halfSize,
  scale,
}: TierPinnaclesProps) {
  const near = { u: centerU - halfSize, v: centerV - halfSize };
  const far = { u: centerU + halfSize, v: centerV + halfSize };
  return (
    <>
      <Stupa at={{ u: far.u, v: near.v, z }} scale={scale} />
      <Stupa at={{ u: near.u, v: far.v, z }} scale={scale} />
      <Stupa at={{ u: near.u, v: near.v, z }} scale={scale} />
    </>
  );
}

const TUGU_TIERS = [
  { z: 0, halfSize: 17, height: 4, inset: 0.6, tone: TONES.darkStone },
  { z: 4, halfSize: 13, height: 5, inset: 1, tone: TONES.wall },
  { z: 9, halfSize: 11, height: 2, inset: 0, tone: TONES.gold },
  { z: 11, halfSize: 9, height: 6, inset: 1.5, tone: TONES.wall },
  { z: 17, halfSize: 6.5, height: 19, inset: 1, tone: TONES.wall },
  { z: 36, halfSize: 7.5, height: 2.5, inset: 0, tone: TONES.gold },
  { z: 38.5, halfSize: 5.5, height: 4, inset: 1, tone: TONES.wall },
  { z: 42.5, halfSize: 5, height: 13, inset: 4.6, tone: TONES.gold },
] as const;
const TUGU_PANEL = { width: 6, height: 12 };

export function TuguJogjaArt() {
  const panelWall = ISLAND_CENTER - 6;
  const panelStart = ISLAND_CENTER - TUGU_PANEL.width / 2;
  return (
    <>
      <GardenLamp at={{ u: 48, v: 30, z: 0 }} />
      <GardenLamp at={{ u: 30, v: 48, z: 0 }} />
      {TUGU_TIERS.map((tier) => (
        <CenteredBlock key={tier.z} {...CENTER} {...tier} />
      ))}
      <GoldPanel
        side="left"
        at={{ u: panelStart + TUGU_PANEL.width, v: panelWall, z: 20 }}
      />
      <GoldPanel side="right" at={{ u: panelWall, v: panelStart, z: 20 }} />
      <GoldFinial at={centerAt(54)} />
      <GardenLamp at={{ u: 26, v: 5, z: 0 }} />
      <GardenLamp at={{ u: 5, v: 26, z: 0 }} />
    </>
  );
}

function GoldPanel({ side, at }: { side: "left" | "right"; at: IsoPoint }) {
  const { width, height } = TUGU_PANEL;
  return (
    <IsoFace side={side} origin={at}>
      <rect
        y={-height}
        width={width}
        height={height}
        strokeWidth="0.9"
        className={`stroke-heading ${side === "left" ? "fill-gold" : "fill-map-mid"}`}
      />
      <path
        d={`M${width / 2} -2L1.5 ${-height / 2}L${width / 2} ${2 - height}L${width - 1.5} ${-height / 2}Z`}
        className={side === "left" ? "fill-page" : "fill-gold-light"}
      />
    </IsoFace>
  );
}

const JOGLO_FLOOR_Z = 4;
const JOGLO_WALL = { near: 11, size: 34, height: 21 };
const JOGLO_EAVE_Z = JOGLO_FLOOR_Z + 20;
const JOGLO_EAVE = { near: 2, size: 52 };
const JOGLO_PILLARS: readonly { u: number; v: number }[] = [
  { u: 47, v: 6 },
  { u: 6, v: 47 },
  { u: 26.5, v: 6 },
  { u: 6, v: 26.5 },
  { u: 6, v: 6 },
];
const PILLAR_SIZE = 2.6;

export function JogloArt() {
  const { near, size, height } = JOGLO_WALL;
  const windowSize = { width: 7, height: 8 };
  return (
    <>
      <CenteredBlock
        {...CENTER}
        halfSize={25}
        height={JOGLO_FLOOR_Z}
        inset={0.6}
        tone={TONES.darkStone}
      />
      <IsoBlock
        u={near}
        v={near}
        z={JOGLO_FLOOR_Z}
        width={size}
        depth={size}
        height={height}
        tone={TONES.wall}
      />
      <WoodenDoor
        side="left"
        at={{ u: 38, v: near, z: JOGLO_FLOOR_Z }}
        width={9}
        height={14}
      />
      <LitWindow side="left" at={{ u: 24, v: near, z: 8 }} {...windowSize} />
      <LitWindow
        side="left"
        at={{ u: 45, v: near, z: 8 }}
        width={5}
        height={8}
      />
      <LitWindow side="right" at={{ u: near, v: 14, z: 8 }} {...windowSize} />
      <LitWindow side="right" at={{ u: near, v: 33, z: 8 }} {...windowSize} />
      {JOGLO_PILLARS.map((pillar) => (
        <IsoBlock
          key={`${pillar.u}-${pillar.v}`}
          {...pillar}
          z={JOGLO_FLOOR_Z}
          width={PILLAR_SIZE}
          depth={PILLAR_SIZE}
          height={JOGLO_EAVE_Z - JOGLO_FLOOR_Z}
          tone={TONES.wood}
        />
      ))}
      <JogloRoof />
    </>
  );
}

function JogloRoof() {
  const { near: eaveNear, size: eaveSize } = JOGLO_EAVE;
  return (
    <>
      <IsoBlock
        u={eaveNear}
        v={eaveNear}
        z={JOGLO_EAVE_Z}
        width={eaveSize}
        depth={eaveSize}
        height={2}
        tone={TONES.wood}
      />
      <IsoBlock
        u={eaveNear}
        v={eaveNear}
        z={JOGLO_EAVE_Z + 2}
        width={eaveSize}
        depth={eaveSize}
        height={8}
        insetU={14}
        insetV={14}
        tone={TONES.wood}
        courses={4}
      />
      <IsoBlock
        u={16}
        v={16}
        z={JOGLO_EAVE_Z + 10}
        width={24}
        depth={24}
        height={16}
        insetU={5}
        insetV={10.5}
        tone={TONES.wood}
        courses={4}
      />
      <IsoBlock
        u={19.5}
        v={26}
        z={JOGLO_EAVE_Z + 26}
        width={17}
        depth={4}
        height={2.5}
        tone={TONES.gold}
      />
      <GoldFinial at={centerAt(JOGLO_EAVE_Z + 29)} />
    </>
  );
}

const GUNUNGAN_ORIGIN: IsoPoint = { u: 50, v: 26, z: 7 };
const GUNUNGAN_THICKNESS = 5;
// Digambar tampak depan pada bidang selebar 44 satuan.
const GUNUNGAN_OUTLINE =
  "M22-56C20-46 6-36 2-18Q0-8 5 0H39Q44-8 42-18C38-36 24-46 22-56Z";

export function GununganArt() {
  return (
    <>
      <IsoBlock
        u={4}
        v={18}
        width={48}
        depth={20}
        height={4}
        insetU={0.6}
        insetV={0.6}
        tone={TONES.darkStone}
      />
      <IsoBlock
        u={9}
        v={23}
        z={4}
        width={38}
        depth={10}
        height={3}
        tone={TONES.wood}
      />
      <ExtrudedEdge
        pathData={GUNUNGAN_OUTLINE}
        origin={GUNUNGAN_ORIGIN}
        thickness={GUNUNGAN_THICKNESS}
        edgeClassName="fill-ribbon"
      />
      <IsoFace side="left" origin={GUNUNGAN_ORIGIN}>
        <GununganFace />
      </IsoFace>
      <GardenLamp at={{ u: 44, v: 8, z: 0 }} />
      <GardenLamp at={{ u: 12, v: 8, z: 0 }} />
    </>
  );
}

function GununganFace() {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path
        d={GUNUNGAN_OUTLINE}
        strokeWidth="1.3"
        className="fill-gold stroke-heading"
      />
      <path
        d="M22-48C19-40 9-32 5.5-17Q4-9 7.5-3H36.5Q40-9 38.5-17C35-32 25-40 22-48Z"
        className="fill-primary"
      />
      <path
        d="M22-48C25-40 35-32 38.5-17Q40-9 36.5-3H22Z"
        className="fill-ribbon"
      />
      <path
        d="M22-14V-42M22-22Q14-22 11-17M22-22Q30-22 33-17M22-28Q15-29 12.5-25M22-28Q29-29 31.5-25M22-34Q17-35 15.5-32M22-34Q27-35 28.5-32"
        fill="none"
        strokeWidth="1.5"
        className="stroke-gold-light"
      />
      <g className={`fill-gold ${styles.twinkle}`}>
        <circle cx="11" cy="-17" r="1.6" />
        <circle cx="33" cy="-17" r="1.6" />
        <circle cx="12.5" cy="-25" r="1.5" />
        <circle cx="31.5" cy="-25" r="1.5" />
        <circle cx="22" cy="-42" r="1.7" />
      </g>
      <path
        d="M14-3V-9H30V-3ZM12-9L22-15L32-9Z"
        strokeWidth="0.9"
        className="fill-map-mid stroke-heading"
      />
      <path d="M20-3V-8H24V-3Z" className="fill-gold-light" />
      <path
        d="M4.5-18C8-34 18-42 21-50"
        fill="none"
        strokeWidth="1"
        className="stroke-page/80"
      />
    </g>
  );
}
