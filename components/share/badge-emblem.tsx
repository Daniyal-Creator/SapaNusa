import { GununganSilhouette } from "@/components/ui/nusantara-silhouettes";
import { HaloRays } from "@/components/ui/svg-motifs";
import type { BadgeTierId } from "@/lib/achievement/badges";
import { spreadEvenly } from "@/lib/ornament-pattern";

type Metal = "bronze" | "silver" | "gold";
type CenterMotif = "sprout" | "kawung" | "gunungan";

type BadgeDesign = {
  metal: Metal;
  centerMotif: CenterMotif;
  hasTumpalRing: boolean;
  hasHaloRays: boolean;
  hasJewels: boolean;
};

// Tiap tingkat menambah hiasan dari tingkat sebelumnya agar lencana terlihat makin mewah.
const BADGE_DESIGNS: Record<BadgeTierId, BadgeDesign> = {
  tunas: {
    metal: "bronze",
    centerMotif: "sprout",
    hasTumpalRing: false,
    hasHaloRays: false,
    hasJewels: false,
  },
  penjelajah: {
    metal: "silver",
    centerMotif: "sprout",
    hasTumpalRing: true,
    hasHaloRays: false,
    hasJewels: false,
  },
  pencerita: {
    metal: "gold",
    centerMotif: "kawung",
    hasTumpalRing: true,
    hasHaloRays: false,
    hasJewels: false,
  },
  duta: {
    metal: "gold",
    centerMotif: "kawung",
    hasTumpalRing: true,
    hasHaloRays: true,
    hasJewels: false,
  },
  pusaka: {
    metal: "gold",
    centerMotif: "gunungan",
    hasTumpalRing: true,
    hasHaloRays: true,
    hasJewels: true,
  },
};

type MetalClasses = {
  base: string;
  rim: string;
  inner: string;
  motif: string;
};

const METAL_CLASSES: Record<Metal, MetalClasses> = {
  bronze: {
    base: "fill-bronze",
    rim: "stroke-bronze-dark",
    inner: "fill-bronze-light",
    motif: "fill-bronze-dark",
  },
  silver: {
    base: "fill-silver",
    rim: "stroke-silver-dark",
    inner: "fill-silver-light",
    motif: "fill-silver-dark",
  },
  gold: {
    base: "fill-gold",
    rim: "stroke-accent-brown",
    inner: "fill-gold-light",
    motif: "fill-accent-brown",
  },
};

const VIEWBOX_SIZE = 200;
const CENTER = VIEWBOX_SIZE / 2;
const RIM_RADIUS = 70;
const RIM_STROKE_WIDTH = 6;
const INNER_RADIUS = 50;
const FULL_TURN_DEGREES = 360;

const TUMPAL_COUNT = 16;
const TUMPAL_BASE_RADIUS = 52;
const TUMPAL_TIP_RADIUS = 66;
const TUMPAL_HALF_WIDTH = 7;

const JEWEL_COUNT = 8;
const JEWEL_RADIUS = 5;

const HALO_INNER_RADIUS = 78;
const HALO_OUTER_RADIUS = 96;
const HALO_RAY_COUNT = 24;
const HALO_STROKE_WIDTH = 5;

const GUNUNGAN_WIDTH = 120;
const GUNUNGAN_HEIGHT = 154;
const GUNUNGAN_SCALE = 0.5;

type BadgeEmblemProps = {
  tierId: BadgeTierId;
  className?: string;
};

export function BadgeEmblem({ tierId, className }: BadgeEmblemProps) {
  const design = BADGE_DESIGNS[tierId];
  const metal = METAL_CLASSES[design.metal];

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      aria-hidden="true"
      className={className}
    >
      {design.hasHaloRays && (
        <HaloRays
          centerX={CENTER}
          centerY={CENTER}
          innerRadius={HALO_INNER_RADIUS}
          outerRadius={HALO_OUTER_RADIUS}
          count={HALO_RAY_COUNT}
          strokeWidth={HALO_STROKE_WIDTH}
          className="stroke-gold"
        />
      )}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RIM_RADIUS}
        strokeWidth={RIM_STROKE_WIDTH}
        className={`${metal.base} ${metal.rim}`}
      />
      {design.hasTumpalRing && <TumpalRing className={metal.motif} />}
      <circle
        cx={CENTER}
        cy={CENTER}
        r={INNER_RADIUS}
        className={metal.inner}
      />
      <CenterMotifShape motif={design.centerMotif} className={metal.motif} />
      {design.hasJewels && <JewelRing />}
    </svg>
  );
}

type MotifProps = {
  className: string;
};

/** Tumpal yang mengelilingi medali, seperti pinggiran kain songket. */
function TumpalRing({ className }: MotifProps) {
  return (
    <g className={className}>
      {spreadEvenly(0, FULL_TURN_DEGREES, TUMPAL_COUNT).map((angle) => (
        <path
          key={angle}
          d={`M${CENTER - TUMPAL_HALF_WIDTH} ${CENTER - TUMPAL_BASE_RADIUS} L${CENTER} ${CENTER - TUMPAL_TIP_RADIUS} L${CENTER + TUMPAL_HALF_WIDTH} ${CENTER - TUMPAL_BASE_RADIUS} Z`}
          transform={`rotate(${angle} ${CENTER} ${CENTER})`}
        />
      ))}
    </g>
  );
}

/** Batu permata merah di sepanjang tepi medali tingkat tertinggi. */
function JewelRing() {
  return (
    <g strokeWidth={2} className="fill-danger stroke-gold-light">
      {spreadEvenly(0, FULL_TURN_DEGREES, JEWEL_COUNT).map((angle) => (
        <circle
          key={angle}
          cx={CENTER}
          cy={CENTER - RIM_RADIUS}
          r={JEWEL_RADIUS}
          transform={`rotate(${angle} ${CENTER} ${CENTER})`}
        />
      ))}
    </g>
  );
}

type CenterMotifShapeProps = MotifProps & {
  motif: CenterMotif;
};

function CenterMotifShape({ motif, className }: CenterMotifShapeProps) {
  switch (motif) {
    case "sprout":
      return <SproutMotif className={className} />;
    case "kawung":
      return <KawungMotif className={className} />;
    case "gunungan":
      return (
        <g
          className={className}
          transform={`translate(${CENTER} ${CENTER}) scale(${GUNUNGAN_SCALE}) translate(${-GUNUNGAN_WIDTH / 2} ${-GUNUNGAN_HEIGHT / 2})`}
        >
          <GununganSilhouette x={0} y={0} />
        </g>
      );
  }
}

/** Tunas dua daun: lambang awal perjalanan belajar. */
function SproutMotif({ className }: MotifProps) {
  return (
    <g className={className}>
      <rect x="97" y="98" width="6" height="32" rx="3" />
      <path d="M100 106 C84 106 74 94 76 78 C92 80 100 92 100 106 Z" />
      <path d="M100 100 C116 100 126 88 124 72 C108 74 100 86 100 100 Z" />
    </g>
  );
}

const KAWUNG_PETAL_ANGLES = [45, 135, 225, 315];

/** Empat kelopak kawung, motif batik klasik Jawa. */
function KawungMotif({ className }: MotifProps) {
  return (
    <g className={className}>
      {KAWUNG_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx={CENTER}
          cy={CENTER - 20}
          rx="11"
          ry="18"
          transform={`rotate(${angle} ${CENTER} ${CENTER})`}
        />
      ))}
      <circle cx={CENTER} cy={CENTER} r="5" className="fill-page" />
    </g>
  );
}
