import { HaloRays } from "@/components/ui/svg-motifs";
import type { RegionalEmblem as RegionalEmblemKind } from "@/lib/regional-culture";
import { UI_TEXT } from "@/lib/ui-text";

const MEDALLION_CENTER = 48;
const RAY_COUNT = 24;

// Warna dasar medali mengikuti kain khas daerah: sogan cokelat Jawa, biru-hijau mega mendung Sunda.
const MEDALLION_FILL_CLASSES: Record<RegionalEmblemKind, string> = {
  gunungan: "fill-primary",
  kujang: "fill-teal-dark",
};

type RegionalEmblemProps = {
  emblem: RegionalEmblemKind;
  className?: string;
};

/** Medali bundar berisi lambang daerah Bahasa Target, pengganti kompas pada banner Belajar. */
export function RegionalEmblem({ emblem, className }: RegionalEmblemProps) {
  const label = UI_TEXT.learn.regionalEmblem[emblem];

  return (
    <svg
      viewBox="0 0 96 96"
      role="img"
      aria-label={label}
      className={className}
    >
      <title>{label}</title>
      <circle
        cx={MEDALLION_CENTER}
        cy={MEDALLION_CENTER}
        r="45"
        strokeWidth="3"
        className="fill-gold-light stroke-bronze"
      />
      <HaloRays
        centerX={MEDALLION_CENTER}
        centerY={MEDALLION_CENTER}
        innerRadius={36}
        outerRadius={42}
        count={RAY_COUNT}
        strokeWidth={2}
        className="stroke-bronze"
      />
      <circle
        cx={MEDALLION_CENTER}
        cy={MEDALLION_CENTER}
        r="33"
        strokeWidth="3"
        className={`stroke-gold ${MEDALLION_FILL_CLASSES[emblem]}`}
      />
      {emblem === "gunungan" ? <GununganMark /> : <KujangMark />}
    </svg>
  );
}

// Gunungan wayang: kayon berbentuk gunung dengan pohon hayat di tengahnya.
function GununganMark() {
  return (
    <g>
      <path
        d="M48 20C38 30 31 44 29 70h38C65 44 58 30 48 20Z"
        className="fill-gold"
      />
      <path
        d="M48 34v30M48 44l-7-6M48 44l7-6M48 54l-9-6M48 54l9-6"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        className="stroke-primary"
      />
      <path d="M41 70v-6h14v6" className="fill-primary" />
    </g>
  );
}

// Kujang: senjata pusaka Sunda dengan bilah melengkung, lekuk perut, dan lubang mata di bilahnya.
function KujangMark() {
  return (
    <g>
      <path
        d="M44 63C42 54 41 45 43 37C44 31 42 24 38 16C45 20 50 25 51 30L56 28L52 35C59 40 61 49 55 56C53 58 53 61 54 63Z"
        className="fill-gold"
      />
      <circle cx="47" cy="41" r="1.8" className="fill-teal-dark" />
      <circle cx="50" cy="47" r="1.8" className="fill-teal-dark" />
      <circle cx="48.5" cy="54" r="1.8" className="fill-teal-dark" />
      <rect
        x="40"
        y="63"
        width="18"
        height="4"
        rx="2"
        className="fill-bronze-light"
      />
      <path d="M45 67h8l1 10H44Z" className="fill-gold" />
    </g>
  );
}
