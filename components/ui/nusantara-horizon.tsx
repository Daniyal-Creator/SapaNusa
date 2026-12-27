import {
  CandiSilhouette,
  HonaiSilhouette,
  PinisiSilhouette,
  PuraBaliSilhouette,
  RumahGadangSilhouette,
  TongkonanSilhouette,
} from "./nusantara-silhouettes";

const PALM_POSITIONS = [
  { x: 220, y: 182, flip: false },
  { x: 696, y: 186, flip: true },
  { x: 1112, y: 184, flip: false },
] as const;

type NusantaraHorizonProps = {
  horizonColor: string;
  className?: string;
};

// Bukit dan siluet bangunan Nusantara di kaki latar; tinggi diatur pemakai lewat className.
export function NusantaraHorizon({
  horizonColor,
  className = "",
}: NusantaraHorizonProps) {
  return (
    <svg
      viewBox="0 0 1440 280"
      preserveAspectRatio="xMidYMax slice"
      className={`absolute inset-x-0 bottom-0 w-full ${className}`}
    >
      <path
        d="M0 280 L0 198 Q120 146 250 186 T530 162 Q650 112 760 156 T1040 168 Q1210 120 1340 172 L1440 158 L1440 280 Z"
        className="fill-surface-strong/45"
      />

      <g
        className="fill-current opacity-30 transition-[color] duration-700 ease-standard motion-reduce:transition-none"
        style={{ color: horizonColor }}
      >
        <RumahGadangSilhouette x={52} y={146} />
        <PinisiSilhouette x={278} y={134} />
        <CandiSilhouette x={476} y={128} />
        <PuraBaliSilhouette x={724} y={120} />
        <TongkonanSilhouette x={958} y={134} />
        <HonaiSilhouette x={1168} y={164} />
        {PALM_POSITIONS.map((palm) => (
          <PalmTreeSilhouette
            key={palm.x}
            x={palm.x}
            y={palm.y}
            flip={palm.flip}
          />
        ))}
      </g>

      <path
        d="M0 280 L0 246 Q240 232 480 244 T960 240 T1440 248 L1440 280 Z"
        className="fill-surface-strong/65"
      />
    </svg>
  );
}

function PalmTreeSilhouette({
  x,
  y,
  flip,
}: {
  x: number;
  y: number;
  flip: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <path d="M18 70 Q16 38 22 14 L26 14 Q22 38 24 70 Z" />
      <path d="M24 14 Q8 4 0 18 Q12 14 24 18 Z" />
      <path d="M24 14 Q38 4 48 16 Q36 14 24 18 Z" />
      <path d="M24 14 Q16 0 28 0 Q28 8 24 14 Z" />
    </g>
  );
}
