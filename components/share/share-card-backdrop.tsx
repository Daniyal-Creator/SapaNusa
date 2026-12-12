import {
  CandiSilhouette,
  GununganSilhouette,
  PuraBaliSilhouette,
  RumahGadangSilhouette,
  TongkonanSilhouette,
} from "@/components/ui/nusantara-silhouettes";
import { MegaMendung } from "@/components/ui/ornaments";
import { BeadRow, TumpalRow } from "@/components/ui/svg-motifs";

const CARD_WIDTH = 1080;
const TUMPAL_COUNT = 27;

/** Latar kartu bagikan: pola kawung, pinggiran tumpal, awan mega mendung, dan siluet bangunan adat. */
export function ShareCardBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none"
    >
      <div className="ornament-kawung absolute inset-0 opacity-[0.06]" />
      <div className="absolute top-[18%] left-1/2 aspect-square w-[120%] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <TumpalBand position="top" />
      <MegaMendung className="absolute top-[3%] -left-[4%] w-[30%] opacity-25" />
      <MegaMendung className="absolute top-[7%] -right-[6%] w-[26%] -scale-x-100 opacity-20" />
      <CulturalSkyline />
      <TumpalBand position="bottom" />
    </div>
  );
}

type TumpalBandProps = {
  position: "top" | "bottom";
};

function TumpalBand({ position }: TumpalBandProps) {
  const isTop = position === "top";

  return (
    <svg
      viewBox={`0 0 ${CARD_WIDTH} 64`}
      className={`absolute inset-x-0 w-full ${isTop ? "top-0" : "bottom-0 -scale-y-100"}`}
    >
      <rect width={CARD_WIDTH} height="14" className="fill-ribbon" />
      <TumpalRow
        startX={0}
        endX={CARD_WIDTH}
        count={TUMPAL_COUNT}
        baseY={14}
        height={30}
        pointsDown
        className="fill-gold"
      />
      <BeadRow
        startX={0}
        endX={CARD_WIDTH}
        count={TUMPAL_COUNT}
        centerY={54}
        radius={5}
        className="fill-gold-light"
      />
    </svg>
  );
}

function CulturalSkyline() {
  return (
    <svg
      viewBox={`0 0 ${CARD_WIDTH} 260`}
      preserveAspectRatio="xMidYMax meet"
      className="absolute inset-x-0 bottom-[40px] w-full"
    >
      <g className="fill-page/10">
        <CandiSilhouette x={20} y={118} />
        <PuraBaliSilhouette x={220} y={108} />
        <TongkonanSilhouette x={690} y={122} />
        <RumahGadangSilhouette x={880} y={128} />
      </g>
      <g className="fill-gold/25">
        <GununganSilhouette x={480} y={86} />
      </g>
      <path
        d={`M0 260 Q270 236 540 244 T${CARD_WIDTH} 238 L${CARD_WIDTH} 260 Z`}
        className="fill-gold/20"
      />
    </svg>
  );
}
