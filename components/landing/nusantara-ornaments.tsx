// Ornamen Nusantara bergaya awan mega mendung: isi krem, garis emas tipis, tanpa warna gelap,
// supaya hanya mengisi ruang kosong tanpa bersaing dengan konten.
type OrnamentProps = {
  className?: string;
};

const SOFT_FILL = "fill-highlight stroke-border-deco";

export function SoftGunungan({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 120 128" aria-hidden="true" className={className}>
      <path
        d="M60 6C38 30 20 62 16 112h88C100 62 82 30 60 6Z"
        strokeWidth="3"
        className={SOFT_FILL}
      />
      <path
        d="M60 104V40M60 84c-10-4-18-12-20-24M60 84c10-4 18-12 20-24M60 64c-7-3-12-9-13-17M60 64c7-3 12-9 13-17"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-border-deco"
      />
      <rect
        x="10"
        y="112"
        width="100"
        height="9"
        rx="4"
        strokeWidth="3"
        className={SOFT_FILL}
      />
    </svg>
  );
}

export function Keris({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 40 200" aria-hidden="true" className={className}>
      <path
        d="M15 6c7-5 16-1 14 8-1 6-6 10-6 22h-7c0-9-5-16-1-30Z"
        strokeWidth="2.5"
        className={SOFT_FILL}
      />
      <path d="M5 37h30l-5 8H10Z" strokeWidth="2.5" className={SOFT_FILL} />
      <path
        d="M11.2 46L13.7 51L14.8 57L14.1 62L12.2 67L10.4 73L9.9 78L11.0 84L13.2 89L15.3 94L16.2 100L15.7 105L14.3 110L12.9 116L12.6 121L13.6 126L15.4 132L17.1 137L17.9 142L17.6 148L16.6 153L15.7 158L15.5 164L16.4 169L17.9 175L19.3 180L20.1 185L20.1 191L19.7 196L20.3 196L21.8 191L22.7 185L22.8 180L22.1 175L21.3 169L21.1 164L21.9 158L23.4 153L25.1 148L26.0 142L25.8 137L24.6 132L23.4 126L22.9 121L23.8 116L25.7 110L27.7 105L28.8 100L28.4 94L26.8 89L25.1 84L24.5 78L25.5 73L27.8 67L30.2 62L31.4 57L30.8 51L28.8 46Z"
        strokeWidth="2.5"
        strokeLinejoin="round"
        className={SOFT_FILL}
      />
    </svg>
  );
}

const MELATI_PETAL_ANGLES = [0, 72, 144, 216, 288];

export function Melati({ className }: OrnamentProps) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={className}>
      {MELATI_PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="30"
          cy="16"
          rx="8"
          ry="13"
          transform={`rotate(${angle} 30 30)`}
          strokeWidth="2.5"
          className={SOFT_FILL}
        />
      ))}
      <circle cx="30" cy="30" r="5" className="fill-gold" />
    </svg>
  );
}

// Motif kawung: empat kelopak lonjong yang saling membelakangi, diulang lewat pattern SVG.
export function KawungPatch({ className }: OrnamentProps) {
  return (
    <svg aria-hidden="true" className={className}>
      <defs>
        <pattern
          id="kawung-soft"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" strokeWidth="1.5" className="stroke-border-deco">
            <ellipse cx="20" cy="9" rx="6" ry="9" />
            <ellipse cx="20" cy="31" rx="6" ry="9" />
            <ellipse cx="9" cy="20" rx="9" ry="6" />
            <ellipse cx="31" cy="20" rx="9" ry="6" />
          </g>
          <circle cx="20" cy="20" r="1.8" className="fill-border-deco" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#kawung-soft)" />
    </svg>
  );
}
