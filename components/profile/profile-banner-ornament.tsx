import {
  CandiSilhouette,
  GununganSilhouette,
  PuraBaliSilhouette,
  RumahGadangSilhouette,
  TongkonanSilhouette,
} from "@/components/ui/nusantara-silhouettes";
import { MegaMendung } from "@/components/ui/ornaments";

export function ProfileBannerOrnament() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none"
    >
      <div className="ornament-kawung absolute inset-0 [mask-image:linear-gradient(to_right,black,transparent_75%)] opacity-[0.07]" />
      <div className="ornament-tumpal absolute inset-x-0 top-0 -scale-y-100 opacity-40" />
      <FlowingLines />
      <MegaMendung className="absolute top-4 left-[42%] hidden w-36 opacity-20 md:block" />
      <MegaMendung className="absolute bottom-6 left-[58%] hidden w-28 -scale-x-100 opacity-15 lg:block" />
      <CulturalSkyline />
    </div>
  );
}

// Garis berombak bergaya ukiran: satu garis utama, satu garis titik-titik, dan sulur di ujungnya.
function FlowingLines() {
  return (
    <svg
      viewBox="0 0 1200 200"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
    >
      <g fill="none" strokeLinecap="round" className="stroke-gold">
        <path
          d="M-20 150 C140 104 280 196 440 150 S740 104 900 150 S1120 196 1220 150"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          opacity="0.3"
        />
        <path
          d="M-20 168 C140 122 280 214 440 168 S740 122 900 168 S1120 214 1220 168"
          strokeWidth="2.5"
          strokeDasharray="0.1 10"
          vectorEffect="non-scaling-stroke"
          opacity="0.35"
        />
        <path
          d="M-20 40 C120 70 220 10 360 36 S560 72 680 30"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          opacity="0.2"
        />
      </g>
    </svg>
  );
}

function CulturalSkyline() {
  return (
    <svg
      viewBox="0 0 560 180"
      preserveAspectRatio="xMaxYMax meet"
      className="absolute right-0 bottom-0 h-[88%] w-auto max-w-full opacity-40 sm:opacity-100"
    >
      <circle cx="270" cy="72" r="60" className="fill-gold/15" />
      <circle cx="270" cy="72" r="36" className="fill-gold/15" />

      <g className="fill-page/8">
        <PuraBaliSilhouette x={130} y={48} />
        <TongkonanSilhouette x={326} y={62} />
      </g>

      <g className="fill-page/15">
        <CandiSilhouette x={10} y={58} />
        <GununganSilhouette x={210} y={26} />
        <RumahGadangSilhouette x={380} y={68} />
      </g>

      <path
        d="M0 180 Q140 166 280 172 T560 168 L560 180 Z"
        className="fill-gold/20"
      />
    </svg>
  );
}
