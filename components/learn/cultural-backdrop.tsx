import { MegaMendung } from "@/components/ui/ornaments";

const PALM_POSITIONS = [
  { x: 220, y: 182, flip: false },
  { x: 696, y: 186, flip: true },
  { x: 1112, y: 184, flip: false },
] as const;

export function CulturalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_72%_46%_at_42%_18%,var(--color-surface)_0%,transparent_74%)] opacity-90" />

      <div className="ornament-kawung absolute inset-x-0 top-0 h-28 [mask-image:linear-gradient(to_bottom,black,transparent)] opacity-[0.16]" />
      <div className="ornament-kawung absolute inset-y-0 left-0 hidden w-24 [mask-image:linear-gradient(to_right,black,transparent)] opacity-[0.18] xl:block" />
      <div className="ornament-kawung absolute inset-y-0 right-0 hidden w-24 [mask-image:linear-gradient(to_left,black,transparent)] opacity-[0.18] xl:block" />

      <UpperSkySilhouettes />

      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-4 -left-8 w-44 opacity-45 sm:left-4 sm:w-52" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-14 -right-10 w-44 -scale-x-100 opacity-35 sm:right-6 sm:w-52" />
      <MegaMendung className="motion-safe:animate-cloud-drift absolute top-[38%] -left-10 w-40 opacity-30 sm:left-2" />
      <MegaMendung className="motion-safe:animate-cloud-drift-slow absolute top-[54%] -right-10 hidden w-40 -scale-x-100 opacity-25 md:block" />

      <NusantaraHorizon />
    </div>
  );
}

function UpperSkySilhouettes() {
  return (
    <svg
      viewBox="0 0 1440 300"
      preserveAspectRatio="xMidYMin slice"
      className="absolute inset-x-0 top-12 h-64 w-full sm:top-10 sm:h-76"
    >
      <defs>
        <linearGradient id="skyFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-page)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--color-page)" stopOpacity="1" />
        </linearGradient>
      </defs>

      <circle cx="520" cy="86" r="96" className="fill-gold-light/16" />
      <circle cx="520" cy="86" r="54" className="fill-gold-light/30" />

      {/* Lapisan siluet awan lembut di langit atas */}
      <path
        d="M-40 162 C40 162 72 114 148 118 C196 80 288 86 332 132 C394 114 468 134 504 166 C562 142 642 146 686 174 L-40 174 Z"
        className="fill-surface/70"
      />
      <path
        d="M780 156 C836 124 912 126 960 152 C1018 102 1126 98 1188 142 C1256 112 1344 120 1404 156 L1480 156 L1480 182 L780 182 Z"
        className="fill-surface/65"
      />
      <path
        d="M120 206 C176 176 254 178 302 200 C354 168 438 174 476 208 C524 190 582 194 618 214 L120 214 Z"
        className="fill-surface-strong/25"
      />
      <path
        d="M890 198 C948 172 1022 174 1068 196 C1126 162 1214 166 1264 198 L1360 198 L1360 216 L890 216 Z"
        className="fill-surface-strong/22"
      />

      <rect x="0" y="160" width="1440" height="140" fill="url(#skyFade)" />
    </svg>
  );
}

function NusantaraHorizon() {
  return (
    <svg
      viewBox="0 0 1440 280"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-44 w-full sm:h-52 lg:h-60"
    >
      <path
        d="M0 280 L0 198 Q120 146 250 186 T530 162 Q650 112 760 156 T1040 168 Q1210 120 1340 172 L1440 158 L1440 280 Z"
        className="fill-surface-strong/45"
      />

      <g className="fill-border-deco/30">
        <RumahGadangSilhouette />
        <PinisiSilhouette />
        <CandiSilhouette />
        <PuraBaliSilhouette />
        <TongkonanSilhouette />
        <HonaiSilhouette />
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

function RumahGadangSilhouette() {
  return (
    <g transform="translate(52 146)">
      <path d="M8 58 Q26 42 30 10 Q44 38 64 42 Q80 38 90 4 Q96 36 114 42 Q134 38 148 10 Q152 42 170 58 Z" />
      <rect x="24" y="56" width="130" height="36" rx="2" />
      <rect x="36" y="92" width="10" height="20" />
      <rect x="74" y="92" width="10" height="20" />
      <rect x="112" y="92" width="10" height="20" />
      <rect x="136" y="92" width="10" height="20" />
    </g>
  );
}

function PinisiSilhouette() {
  return (
    <g transform="translate(278 134)">
      <path d="M6 94 L126 94 L112 114 L22 114 Z" />
      <rect x="44" y="20" width="3.5" height="74" />
      <rect x="82" y="28" width="3.5" height="66" />
      <path d="M44 26 L12 84 L44 84 Z" />
      <path d="M48 24 L78 82 L48 82 Z" />
      <path d="M86 32 L120 84 L86 84 Z" />
      <path d="M48 16 L66 36 L48 36 Z" />
    </g>
  );
}

function CandiSilhouette() {
  return (
    <g transform="translate(476 128)">
      <rect x="8" y="98" width="156" height="24" rx="2" />
      <rect x="24" y="78" width="124" height="20" rx="2" />
      <rect x="42" y="60" width="88" height="18" rx="2" />
      <path d="M68 60 Q68 32 86 24 Q104 32 104 60 Z" />
      <rect x="83" y="8" width="6" height="18" rx="2" />
      <path d="M34 78 Q34 66 42 64 Q50 66 50 78 Z" />
      <path d="M122 78 Q122 66 130 64 Q138 66 138 78 Z" />
    </g>
  );
}

function PuraBaliSilhouette() {
  return (
    <g transform="translate(724 120)">
      <rect x="34" y="106" width="56" height="26" rx="2" />
      <path d="M22 106 L62 84 L102 106 Z" />
      <path d="M28 88 L62 68 L96 88 Z" />
      <path d="M35 72 L62 54 L89 72 Z" />
      <path d="M42 58 L62 42 L82 58 Z" />
      <path d="M48 44 L62 28 L76 44 Z" />
      <rect x="60" y="16" width="4" height="14" />
      <path d="M112 132 L112 68 L126 78 L126 132 Z" />
      <path d="M140 132 L140 78 L154 68 L154 132 Z" />
    </g>
  );
}

function TongkonanSilhouette() {
  return (
    <g transform="translate(958 134)">
      <path d="M2 24 Q58 58 134 24 L118 68 Q68 80 18 68 Z" />
      <rect x="32" y="68" width="72" height="28" rx="2" />
      <rect x="38" y="96" width="8" height="22" />
      <rect x="64" y="96" width="8" height="22" />
      <rect x="90" y="96" width="8" height="22" />
    </g>
  );
}

function HonaiSilhouette() {
  return (
    <g transform="translate(1168 164)">
      <path d="M10 48 Q10 4 56 4 Q102 4 102 48 Z" />
      <rect x="22" y="48" width="68" height="40" rx="4" />
      <path d="M114 58 Q114 26 146 26 Q178 26 178 58 Z" />
      <rect x="124" y="58" width="44" height="30" rx="3" />
    </g>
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
