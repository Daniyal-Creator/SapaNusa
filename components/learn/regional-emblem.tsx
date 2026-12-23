import Image from "next/image";
import { HaloRays } from "@/components/ui/svg-motifs";
import type { RegionalEmblem as RegionalEmblemKind } from "@/lib/regional-culture";
import { UI_TEXT } from "@/lib/ui-text";

const MEDALLION_CENTER = 48;
const RAY_COUNT = 24;

// Lambang Jawa berupa ilustrasi medali tokoh wayang kulit; lambang lain digambar sebagai SVG.
const EMBLEM_IMAGE_SOURCES: Partial<Record<RegionalEmblemKind, string>> = {
  wayang: "/images/lambang/wayang-jawa.webp",
};
const EMBLEM_IMAGE_SIZE = 256;

type RegionalEmblemProps = {
  emblem: RegionalEmblemKind;
  className?: string;
};

/** Medali bundar berisi lambang daerah Bahasa Target, pengganti kompas pada banner Belajar. */
export function RegionalEmblem({ emblem, className }: RegionalEmblemProps) {
  const label = UI_TEXT.learn.regionalEmblem[emblem];
  const imageSource = EMBLEM_IMAGE_SOURCES[emblem];

  if (imageSource) {
    return (
      <Image
        src={imageSource}
        alt={label}
        title={label}
        width={EMBLEM_IMAGE_SIZE}
        height={EMBLEM_IMAGE_SIZE}
        className={`object-contain ${className ?? ""}`}
      />
    );
  }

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
        className="fill-teal-dark stroke-gold"
      />
      <KujangMark />
    </svg>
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
