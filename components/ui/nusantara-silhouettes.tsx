// Siluet ikon budaya Nusantara untuk dipakai di dalam <svg>. Warnanya mengikuti fill dari <g> pembungkus.
type SilhouetteProps = {
  x: number;
  y: number;
};

export function RumahGadangSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 58 Q26 42 30 10 Q44 38 64 42 Q80 38 90 4 Q96 36 114 42 Q134 38 148 10 Q152 42 170 58 Z" />
      <rect x="24" y="56" width="130" height="36" rx="2" />
      <rect x="36" y="92" width="10" height="20" />
      <rect x="74" y="92" width="10" height="20" />
      <rect x="112" y="92" width="10" height="20" />
      <rect x="136" y="92" width="10" height="20" />
    </g>
  );
}

export function PinisiSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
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

export function CandiSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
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

export function PuraBaliSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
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

export function TongkonanSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M2 24 Q58 58 134 24 L118 68 Q68 80 18 68 Z" />
      <rect x="32" y="68" width="72" height="28" rx="2" />
      <rect x="38" y="96" width="8" height="22" />
      <rect x="64" y="96" width="8" height="22" />
      <rect x="90" y="96" width="8" height="22" />
    </g>
  );
}

export function HonaiSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M10 48 Q10 4 56 4 Q102 4 102 48 Z" />
      <rect x="22" y="48" width="68" height="40" rx="4" />
      <path d="M114 58 Q114 26 146 26 Q178 26 178 58 Z" />
      <rect x="124" y="58" width="44" height="30" rx="3" />
    </g>
  );
}

// Gunungan wayang kulit: daun besar berlubang gerbang dan pohon hayat, dipotong lewat evenodd.
export function GununganSilhouette({ x, y }: SilhouetteProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        fillRule="evenodd"
        d="M60 0 C40 22 14 62 8 118 Q8 132 22 134 L98 134 Q112 132 112 118 C106 62 80 22 60 0 Z M44 134 L44 110 Q60 96 76 110 L76 134 Z M58 58 L62 58 L62 96 L58 96 Z M60 30 L68 44 L60 54 L52 44 Z M38 70 L46 78 L38 88 L30 78 Z M82 70 L90 78 L82 88 L74 78 Z"
      />
      <rect x="30" y="134" width="60" height="8" rx="2" />
      <rect x="46" y="142" width="28" height="12" rx="2" />
    </g>
  );
}
