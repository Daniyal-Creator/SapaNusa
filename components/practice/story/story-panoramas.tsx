import type { PracticeStoryId } from "@/lib/tutor/practice-story";
import {
  Balloon,
  Bird,
  BirdCage,
  Cat,
  Chicken,
  Clothesline,
  Crab,
  Fire,
  Firework,
  BeachUmbrella,
  Kelir,
  Motion,
  Pinwheel,
  SkyLantern,
  Shore,
  Steam,
  Sway,
  TableFan,
  Walker,
  WallClock,
  WaveLines,
} from "./story-life";
import {
  Angkot,
  Bananas,
  BananaTree,
  Basket,
  BatikCloth,
  Bench,
  Bicycle,
  Boat,
  BusStop,
  Bunting,
  Bush,
  Car,
  ContactShadow,
  DistantVillage,
  CoconutCart,
  Fence,
  FishingNet,
  Flowers,
  Gapura,
  Gong,
  Ground,
  GROUND_Y,
  Hills,
  INK,
  Joglo,
  Kentongan,
  Kite,
  Lantern,
  Lighthouse,
  Mountain,
  Palm,
  Pendopo,
  Pier,
  Pole,
  RiceField,
  RiceSack,
  Rug,
  Sandcastle,
  Saron,
  Saung,
  Scarecrow,
  Sea,
  Signboard,
  Stall,
  StreetLamp,
  StringLights,
  TableWithFood,
  Tree,
  Umbul,
  Well,
  Window,
} from "./story-props";

export const PANORAMA_WIDTH = 3800;
export const PANORAMA_HEIGHT = 800;

const GRASS = { color: "var(--color-paddy-light)", edge: "var(--color-paddy)" };
const SOIL = {
  color: "var(--color-bronze-light)",
  edge: "var(--color-bronze)",
};
const FAR_HAZE = "var(--color-teal-dark)";

// Skala dunia: sekitar 80 satuan untuk 1 meter. Orang dewasa sekitar 130 satuan, pintu sekitar 170.
const CHILD = 0.6;

function Flock({ y, delay }: { y: number; delay: number }) {
  return (
    <>
      <Bird y={y} delay={delay} />
      <Bird y={y + 40} delay={delay + 1.2} s={0.8} />
      <Bird y={y - 30} delay={delay + 2} s={0.7} />
    </>
  );
}

/** Anak yang memegang tali layangan; tangannya kira-kira setinggi dada. */
function KiteFlyer({
  x,
  kiteX,
  kiteY,
  kiteColor,
  shirt,
}: {
  x: number;
  kiteX: number;
  kiteY: number;
  kiteColor: string;
  shirt: string;
}) {
  return (
    <>
      <Kite
        x={kiteX}
        y={kiteY}
        color={kiteColor}
        handX={x + 14}
        handY={GROUND_Y - 4 - 70 * CHILD}
      />
      <Walker x={x} shirt={shirt} s={CHILD} isStill />
    </>
  );
}

// Kampung: sawah bertingkat dengan petani di kejauhan, ayam, jemuran, kincir bambu, dan anak bermain layangan.
function KampungPanorama() {
  return (
    <>
      <Mountain x={700} color="var(--color-teal)" />
      <Mountain x={2300} color="var(--color-teal)" />
      <Hills color="var(--color-paddy)" />
      <DistantVillage
        xs={[120, 200, 300, 820, 900, 2000, 2080, 2160]}
        y={540}
        color={FAR_HAZE}
      />
      <RiceField x1={1180} x2={1460} y={500} />
      <RiceField x1={2700} x2={3200} y={500} />
      <Walker
        x={1250}
        y={538}
        shirt="var(--color-teal)"
        hat
        distance={140}
        s={0.42}
        duration={30}
      />
      <Walker
        x={2780}
        y={538}
        shirt="var(--color-cta)"
        hat
        distance={-120}
        delay={-5}
        s={0.42}
        duration={34}
      />
      <Flock y={150} delay={-8} />
      <Flock y={110} delay={-30} />
      <Ground {...GRASS} />
      {/* Adegan 1: gapura kampung */}
      <Sway delay={-1}>
        <Tree x={60} s={0.9} />
      </Sway>
      <Gapura x={300} s={1.05} />
      <Bunting x1={195} x2={405} y={318} sag={26} />
      <Flowers x={150} />
      <Flowers x={460} color="var(--color-plum)" />
      <Chicken x={500} delay={0.4} />
      <Chicken x={548} flip color="var(--color-terracotta)" delay={1.3} />
      {/* Adegan 2: warung kopi dan pos ronda */}
      <Pendopo x={640} s={0.55} roof="var(--color-bronze)" />
      <Kentongan x={602} y={546} />
      <Stall
        x={900}
        awning="var(--color-teal)"
        goods={[
          "var(--color-bronze-dark)",
          "var(--color-card)",
          "var(--color-gold)",
        ]}
      />
      <Steam x={900} y={506} color="var(--color-card)" />
      <Bench x={1110} />
      <Bicycle x={1230} s={0.9} />
      {/* Adegan 3: balai desa */}
      <Umbul x={1440} color="var(--color-cta)" />
      <Pendopo x={1680} />
      <Signboard x={1680} y={318} w={220} color="var(--color-gold-light)" />
      <Umbul x={1920} color="var(--color-card)" />
      {/* Adegan 4: teras rumah simbah tetangga */}
      <Clothesline x1={1990} x2={2140} y={500} />
      <Joglo x={2420} />
      <Steam x={2470} y={296} count={2} color="var(--color-silver-light)" />
      <Well x={2690} s={0.8} />
      <Chicken x={2300} delay={0.9} />
      {/* Adegan 5: lapangan desa */}
      <Sway delay={-3}>
        <Tree x={2810} s={1.1} crown="var(--color-success)" />
      </Sway>
      <Pinwheel x={2740} h={200} />
      <path
        d={`M2880 ${GROUND_Y} V${GROUND_Y - 160} H3160 V${GROUND_Y}`}
        fill="none"
        stroke={INK}
        strokeWidth={8}
      />
      <path
        d={`M2880 ${GROUND_Y} V${GROUND_Y - 160} H3160 V${GROUND_Y}`}
        fill="none"
        stroke="var(--color-card)"
        strokeWidth={4}
      />
      <ContactShadow halfWidth={18} x={2990} y={GROUND_Y} />
      <circle
        cx="2990"
        cy={GROUND_Y - 14}
        r="14"
        fill="var(--color-card)"
        stroke={INK}
        strokeWidth={4}
      />
      <KiteFlyer
        x={3040}
        kiteX={3110}
        kiteY={230}
        kiteColor="var(--color-cta)"
        shirt="var(--color-gold)"
      />
      <KiteFlyer
        x={2930}
        kiteX={2960}
        kiteY={300}
        kiteColor="var(--color-gold)"
        shirt="var(--color-teal)"
      />
      {/* Perpisahan: saung di tepi sawah */}
      <RiceField x1={3260} x2={3800} y={500} />
      <Flock y={190} delay={-18} />
      <Saung x={3470} />
      <Sway delay={-1.2} duration={3.2}>
        <Scarecrow x={3690} />
      </Sway>
      <Sway delay={-2.2}>
        <BananaTree x={3270} s={0.85} />
      </Sway>
      <Flowers x={3600} color="var(--color-plum)" />
    </>
  );
}

// Rumah simbah dibuka seperti rumah boneka. Tinggi plafon sekitar 3 meter, perabot seukuran aslinya.
const HOUSE_TOP = 360;
const FLOOR_Y = GROUND_Y - 24;

function RumahSimbahPanorama() {
  return (
    <>
      <Hills color="var(--color-paddy)" />
      <DistantVillage
        xs={[60, 140, 240, 2300, 2380, 2480, 2900, 2980, 3100]}
        y={545}
        color={FAR_HAZE}
      />
      <Flock y={140} delay={-12} />
      <Ground {...SOIL} />
      {/* Adegan 1: halaman rumah */}
      <Sway delay={-1}>
        <Tree x={80} s={1.1} />
      </Sway>
      <Fence x1={170} x2={270} />
      <Flowers x={330} />
      <Sway delay={-2} duration={5}>
        <BananaTree x={450} s={0.75} />
      </Sway>
      <Chicken x={300} flip delay={0.6} />
      <Chicken x={360} color="var(--color-terracotta)" delay={1.5} />
      {/* Rumah simbah */}
      <ContactShadow halfWidth={840} x={1360} y={GROUND_Y} />
      <rect
        x="560"
        y={HOUSE_TOP}
        width="1600"
        height={GROUND_Y - HOUSE_TOP}
        fill="var(--color-surface)"
        stroke={INK}
        strokeWidth={4}
      />
      <rect
        x="560"
        y="520"
        width="1600"
        height={FLOOR_Y - 520}
        fill="var(--color-surface-strong)"
        opacity={0.55}
      />
      <path
        d={`M480 ${HOUSE_TOP} L760 ${HOUSE_TOP - 140} H1960 L2240 ${HOUSE_TOP} Z`}
        fill="var(--color-terracotta)"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {[860, 1160, 1460, 1760].map((rx) => (
        <path
          key={rx}
          d={`M${rx} ${HOUSE_TOP - 130} L${rx - 100} ${HOUSE_TOP - 4}`}
          stroke={INK}
          strokeWidth={3}
          opacity={0.3}
        />
      ))}
      <rect
        x="1308"
        y={HOUSE_TOP}
        width="24"
        height={GROUND_Y - HOUSE_TOP}
        fill="var(--color-bronze)"
        stroke={INK}
        strokeWidth={4}
      />
      <rect
        x="560"
        y={FLOOR_Y}
        width="1600"
        height="24"
        fill="var(--color-bronze-light)"
        stroke={INK}
        strokeWidth={4}
      />
      {/* Adegan 2: ruang tamu */}
      <Window x={600} y={400} />
      <WallClock x={790} y={466} />
      <rect
        x="880"
        y="392"
        width="56"
        height="66"
        fill="var(--color-gold-light)"
        stroke={INK}
        strokeWidth={4}
      />
      <circle
        cx="908"
        cy="418"
        r="12"
        fill="var(--color-bronze-light)"
        stroke={INK}
        strokeWidth={3}
      />
      <rect
        x="960"
        y="400"
        width="80"
        height="54"
        fill="var(--color-gold-light)"
        stroke={INK}
        strokeWidth={4}
      />
      <circle
        cx="986"
        cy="424"
        r="10"
        fill="var(--color-bronze-light)"
        stroke={INK}
        strokeWidth={3}
      />
      <circle
        cx="1014"
        cy="426"
        r="9"
        fill="var(--color-bronze-light)"
        stroke={INK}
        strokeWidth={3}
      />
      <Rug x={1010} y={FLOOR_Y + 2} w={420} />
      <path
        d={`M860 ${FLOOR_Y} V${FLOOR_Y - 50} Q860 ${FLOOR_Y - 76} 886 ${FLOOR_Y - 76} H1104 Q1130 ${FLOOR_Y - 76} 1130 ${FLOOR_Y - 50} V${FLOOR_Y} Z`}
        fill="var(--color-plum)"
        stroke={INK}
        strokeWidth={4}
      />
      <path
        d={`M872 ${FLOOR_Y - 36} H1118`}
        stroke={INK}
        strokeWidth={3}
        opacity={0.4}
      />
      <Cat x={960} y={FLOOR_Y - 36} />
      <TableWithFood x={1210} y={FLOOR_Y} s={0.7} />
      <Steam
        x={1248}
        y={FLOOR_Y - 96}
        count={2}
        color="var(--color-bronze-light)"
      />
      <TableFan x={720} y={FLOOR_Y} />
      {/* Adegan 3: dapur */}
      <ContactShadow halfWidth={160} x={1550} y={FLOOR_Y} />
      <rect
        x="1400"
        y={FLOOR_Y - 96}
        width="300"
        height="96"
        fill="var(--color-terracotta)"
        stroke={INK}
        strokeWidth={4}
      />
      <rect
        x="1440"
        y={FLOOR_Y - 60}
        width="70"
        height="46"
        rx="8"
        fill={INK}
      />
      <Fire x={1475} y={FLOOR_Y - 16} />
      <rect
        x="1580"
        y={FLOOR_Y - 60}
        width="70"
        height="46"
        rx="8"
        fill={INK}
      />
      <Fire x={1615} y={FLOOR_Y - 16} />
      <path
        d={`M1440 ${FLOOR_Y - 96} Q1446 ${FLOOR_Y - 146} 1500 ${FLOOR_Y - 146} Q1554 ${FLOOR_Y - 146} 1560 ${FLOOR_Y - 96} Z`}
        fill="var(--color-silver)"
        stroke={INK}
        strokeWidth={4}
      />
      <Steam x={1500} y={FLOOR_Y - 150} color="var(--color-card)" />
      <rect
        x="1760"
        y="430"
        width="300"
        height="16"
        fill="var(--color-bronze)"
        stroke={INK}
        strokeWidth={4}
      />
      {[1800, 1870, 1940, 2010].map((px, index) => (
        <circle
          key={px}
          cx={px}
          cy={430 - (index % 2 ? 18 : 14)}
          r={index % 2 ? 18 : 14}
          fill={index % 2 ? "var(--color-silver)" : "var(--color-terracotta)"}
          stroke={INK}
          strokeWidth={4}
        />
      ))}
      <Window x={1800} y={470} w={160} h={70} />
      <path
        d={`M2090 ${HOUSE_TOP} V${HOUSE_TOP + 20}`}
        stroke={INK}
        strokeWidth={3}
      />
      <Bananas x={2090} y={HOUSE_TOP + 20} />
      <Basket x={1790} y={FLOOR_Y} s={0.8} fill="var(--color-terracotta)" />
      <RiceSack x={1990} y={FLOOR_Y} />
      {/* Adegan 4: teras belakang */}
      <Pendopo x={2440} s={0.75} roof="var(--color-bronze-dark)" />
      <BirdCage x={2330} y={522} />
      <Bench x={2460} />
      <Sway delay={-1.5}>
        <Bush x={2660} color="var(--color-success)" />
      </Sway>
      <Flowers x={2600} color="var(--color-plum)" />
      {/* Adegan 5: gerbang rumah saat pamit */}
      <Sway delay={-2.5}>
        <Tree x={2830} />
      </Sway>
      <StreetLamp x={2940} />
      <Gapura x={3070} s={0.8} color="var(--color-bronze)" />
      {/* Perpisahan: halaman depan, mobil siap pulang */}
      <Fence x1={3200} x2={3290} />
      <StreetLamp x={3330} />
      <Car x={3540} />
      <Basket x={3730} fill="var(--color-gold)" />
      <Sway delay={-0.8}>
        <Bush x={3780} color="var(--color-success)" />
      </Sway>
    </>
  );
}

// Pasar: pembeli lalu-lalang di antara lapak, uap dari dandang pecel, bendera kecil berkibar di tiang.
function PasarPanorama() {
  return (
    <>
      <Hills color="var(--color-paddy)" />
      <DistantVillage
        xs={[540, 620, 700, 1340, 1420, 2700, 2780, 2860]}
        y={545}
        color={FAR_HAZE}
      />
      <Flock y={130} delay={-20} />
      <Ground {...SOIL} />
      <Walker x={560} shirt="var(--color-plum)" distance={320} />
      <Walker
        x={1420}
        shirt="var(--color-teal)"
        distance={-300}
        delay={-6}
        hat
      />
      <Walker x={2620} shirt="var(--color-gold)" distance={240} delay={-3} />
      {/* Adegan 1: gerbang pasar */}
      <Sway delay={-1}>
        <Tree x={40} s={0.9} />
      </Sway>
      <Gapura x={260} s={1} color="var(--color-teal)" />
      <Signboard x={260} y={268} w={200} />
      <Bicycle x={470} />
      {/* Adegan 2: lapak buah */}
      <Pole x={640} top={300} />
      <Pole x={1290} top={300} />
      <Bunting x1={640} x2={1290} y={310} sag={30} />
      <Stall x={820} awning="var(--color-cta)" />
      <path
        d={`M760 ${GROUND_Y - 200} V${GROUND_Y - 186} M880 ${GROUND_Y - 200} V${GROUND_Y - 186}`}
        stroke={INK}
        strokeWidth={3}
      />
      <Bananas x={760} y={GROUND_Y - 186} />
      <Bananas x={880} y={GROUND_Y - 186} />
      <Stall
        x={1100}
        awning="var(--color-paddy)"
        goods={[
          "var(--color-terracotta)",
          "var(--color-gold-light)",
          "var(--color-success)",
        ]}
      />
      <Basket x={1260} />
      <Basket x={1210} s={0.8} fill="var(--color-cta)" />
      {/* Adegan 3: warung pecel */}
      <Joglo
        x={1660}
        wall="var(--color-gold-light)"
        roof="var(--color-bronze-dark)"
      />
      <Signboard x={1660} y={372} w={200} color="var(--color-cta)" />
      <ContactShadow halfWidth={46} x={1500} y={GROUND_Y} />
      <path
        d={`M1462 ${GROUND_Y} V${GROUND_Y - 70} H1538 V${GROUND_Y}`}
        fill="var(--color-silver)"
        stroke={INK}
        strokeWidth={4}
      />
      <Steam x={1500} y={GROUND_Y - 76} color="var(--color-card)" />
      <RiceSack x={1870} />
      {/* Adegan 4: meja makan bersama */}
      <Pole x={2090} top={290} />
      <Pole x={2590} top={290} />
      <Bunting x1={2090} x2={2590} y={300} sag={30} />
      <TableWithFood x={2320} s={1.2} />
      <Steam x={2390} y={GROUND_Y - 160} count={2} color="var(--color-card)" />
      <Bench x={2180} />
      <Bench x={2470} />
      <Cat x={2560} y={GROUND_Y} color="var(--color-silver)" />
      {/* Adegan 5: membayar di kasir */}
      <Stall
        x={3010}
        awning="var(--color-plum)"
        goods={["var(--color-gold)", "var(--color-card)", "var(--color-paddy)"]}
      />
      <rect
        x="2930"
        y={GROUND_Y - 130}
        width="80"
        height="40"
        rx="6"
        fill="var(--color-silver)"
        stroke={INK}
        strokeWidth={4}
      />
      <Basket x={2800} fill="var(--color-gold)" />
      {/* Perpisahan: halte depan pasar */}
      <BusStop x={3420} />
      <RiceSack x={3360} s={0.8} />
      <Angkot x={3630} s={0.85} />
      <Walker x={3300} shirt="var(--color-cta)" distance={120} delay={-2} />
    </>
  );
}

const LANTERN_LINE = { x1: 2660, x2: 3180, y: 230, sag: 46 };

// Festival: kembang api di langit malam, wayang di kelir, penjual balon, gong, lampion di tali antar tiang.
function FestivalPanorama() {
  const { x1, x2, y, sag } = LANTERN_LINE;
  return (
    <>
      <Mountain x={1600} color="var(--color-plum)" />
      <Hills color="var(--color-paddy)" />
      <DistantVillage
        xs={[640, 720, 820, 2000, 2080, 2180, 2900]}
        y={545}
        color={FAR_HAZE}
      />
      <Firework x={2500} y={120} color="var(--color-gold)" />
      <Firework x={2860} y={90} color="var(--color-cta)" delay={0.9} />
      <Firework x={3100} y={150} color="var(--color-teal)" delay={1.7} />
      <Firework x={2200} y={160} color="var(--color-card)" delay={2.2} />
      <Ground {...GRASS} />
      <Walker x={700} shirt="var(--color-cta)" distance={300} />
      <Walker x={2000} shirt="var(--color-plum)" distance={-280} delay={-4} />
      {/* Adegan 1: gerbang festival */}
      <Umbul x={60} color="var(--color-cta)" />
      <Gapura x={300} color="var(--color-bronze-dark)" />
      <Signboard x={300} y={268} w={230} color="var(--color-gold)" />
      <Umbul x={500} color="var(--color-gold)" />
      <Balloon
        x={560}
        y={380}
        color="var(--color-cta)"
        tieX={594}
        tieY={GROUND_Y - 72}
      />
      <Balloon
        x={610}
        y={360}
        color="var(--color-teal)"
        tieX={594}
        tieY={GROUND_Y - 72}
        delay={0.7}
      />
      <Balloon
        x={650}
        y={392}
        color="var(--color-gold)"
        tieX={594}
        tieY={GROUND_Y - 72}
        delay={1.3}
      />
      <Walker x={590} shirt="var(--color-paddy)" hat isStill />
      {/* Adegan 2: stan batik dan wayang */}
      <Pole x={680} top={330} />
      <Pole x={1100} top={330} />
      <Bunting x1={680} x2={1100} y={340} sag={24} />
      <BatikCloth x={780} />
      <BatikCloth x={1000} color="var(--color-teal)" />
      <Kelir x={1240} />
      {/* Adegan 3: panggung gamelan */}
      <Pendopo
        x={1690}
        roof="var(--color-plum-dark)"
        floor="var(--color-gold-light)"
      />
      <StringLights x1={1440} x2={1940} y={452} sag={12} />
      <Gong x={1600} y={GROUND_Y - 30} s={0.8} />
      <Saron x={1780} y={GROUND_Y - 30} />
      {/* Adegan 4: stan jajanan */}
      <Stall x={2130} s={0.8} awning="var(--color-teal)" />
      <Stall
        x={2390}
        awning="var(--color-gold)"
        goods={[
          "var(--color-paddy)",
          "var(--color-card)",
          "var(--color-terracotta)",
        ]}
      />
      <Steam x={2390} y={476} color="var(--color-card)" />
      {/* Adegan 5: lampion di tali antar tiang */}
      <Sway delay={-1}>
        <Tree x={2830} crown="var(--color-success)" />
      </Sway>
      <Pole x={x1} top={y - 10} />
      <Pole x={x2} top={y - 10} />
      <path
        d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}`}
        fill="none"
        stroke={INK}
        strokeWidth={3}
      />
      {[0.12, 0.28, 0.44, 0.6, 0.76, 0.9].map((t, index) => (
        <Lantern
          key={t}
          x={x1 + (x2 - x1) * t}
          y={y + 4 * sag * t * (1 - t) + 30}
          color={index % 3 ? "var(--color-cta)" : "var(--color-gold)"}
        />
      ))}
      {/* Perpisahan: bukit pelepasan lampion */}
      {/* Bukit hanya bergaris di punggungnya; kakinya menyatu dengan tanah tanpa garis tepi. */}
      <path
        d={`M3220 ${GROUND_Y} Q3500 ${GROUND_Y - 120} 3800 ${GROUND_Y - 20} V${GROUND_Y + 40} H3220 Z`}
        fill="var(--color-paddy)"
      />
      <path
        d={`M3220 ${GROUND_Y} Q3500 ${GROUND_Y - 120} 3800 ${GROUND_Y - 20}`}
        fill="none"
        stroke={INK}
        strokeWidth={4}
      />
      {[3330, 3420, 3510, 3600, 3700, 3460, 3650].map((lx, index) => (
        <SkyLantern
          key={lx}
          x={lx}
          y={420 - (index % 3) * 40}
          delay={index * 1.3}
        />
      ))}
      <Sway delay={-1.6}>
        <Tree x={3760} s={0.8} crown="var(--color-success)" />
      </Sway>
    </>
  );
}

// Pantai: ombak bergulung, perahu terayun di laut, camar, kepiting, dan anak bermain layangan di pasir.
function PantaiPanorama() {
  return (
    <>
      <path
        d="M1900 472 Q2100 400 2300 440 Q2420 420 2560 472 Z"
        fill={FAR_HAZE}
        opacity={0.3}
      />
      <Sea />
      <WaveLines top={470} count={22} />
      {/* Mercusuar di ujung laut, di belakang dermaga: kakinya di atas papan dermaga supaya tidak bertabrakan. */}
      <g opacity={0.85}>
        <Lighthouse x={3690} y={566} s={0.6} />
      </g>
      <Motion
        className="motion-safe:animate-story-bob"
        duration={4}
        origin="50% 100%"
      >
        <Boat x={2200} y={520} s={0.4} />
      </Motion>
      <Motion
        className="motion-safe:animate-story-bob"
        duration={5}
        delay={-1}
        origin="50% 100%"
      >
        <Boat x={630} y={500} s={0.3} />
      </Motion>
      <Bird y={180} delay={-6} color="var(--color-card)" />
      <Bird y={140} delay={-7} color="var(--color-card)" s={0.8} />
      <Bird y={230} delay={-26} color="var(--color-card)" />
      <Ground color="var(--color-gold-light)" edge="var(--color-highlight)" />
      <Shore y={GROUND_Y - 22} />
      {/* Adegan 1: angkot di jalan pantai */}
      <rect
        x="0"
        y={GROUND_Y - 10}
        width="560"
        height="60"
        fill="var(--color-silver-dark)"
        opacity={0.6}
      />
      <path
        d={`M20 ${GROUND_Y + 20} H540`}
        stroke="var(--color-card)"
        strokeWidth={6}
        strokeDasharray="40 30"
      />
      <Angkot x={280} />
      <Sway delay={-1}>
        <Palm x={500} />
      </Sway>
      {/* Adegan 2: penjual kelapa muda */}
      <Sway delay={-2.5}>
        <Palm x={760} flip />
      </Sway>
      <CoconutCart x={960} />
      <Sway delay={-0.5}>
        <Palm x={1180} />
      </Sway>
      <BeachUmbrella x={1300} color="var(--color-cta)" />
      {/* Adegan 3: perahu nelayan ditarik ke pasir */}
      <FishingNet x1={1420} x2={1560} />
      <Boat x={1720} />
      <Basket x={1920} fill="var(--color-silver)" />
      <Crab x={1960} />
      {/* Adegan 4: main layangan */}
      <KiteFlyer
        x={2250}
        kiteX={2330}
        kiteY={210}
        kiteColor="var(--color-cta)"
        shirt="var(--color-teal)"
      />
      <KiteFlyer
        x={2430}
        kiteX={2520}
        kiteY={160}
        kiteColor="var(--color-teal)"
        shirt="var(--color-cta)"
      />
      <Sandcastle x={2600} />
      <Crab x={2520} />
      <BeachUmbrella x={2690} color="var(--color-teal)" />
      {/* Adegan 5: duduk menikmati senja */}
      <Sway delay={-2}>
        <Palm x={2880} flip />
      </Sway>
      <Bench x={3030} />
      <Sway delay={-1}>
        <Bush x={3170} color="var(--color-paddy)" />
      </Sway>
      {/* Perpisahan: dermaga saat senja */}
      <Pier x1={3300} x2={3800} y={600} />
      <Bird y={260} delay={-12} color="var(--color-card)" s={0.9} />
    </>
  );
}

const PANORAMAS: Record<PracticeStoryId, () => React.JSX.Element> = {
  kampung: KampungPanorama,
  "rumah-simbah": RumahSimbahPanorama,
  pasar: PasarPanorama,
  festival: FestivalPanorama,
  pantai: PantaiPanorama,
};

export function StoryPanorama({
  storyId,
  className = "",
}: {
  storyId: PracticeStoryId;
  className?: string;
}) {
  const Panorama = PANORAMAS[storyId];
  return (
    <svg
      viewBox={`0 0 ${PANORAMA_WIDTH} ${PANORAMA_HEIGHT}`}
      preserveAspectRatio="xMinYMax meet"
      className={className}
    >
      <Panorama />
    </svg>
  );
}
