import {
  BeadRow,
  FinialBud,
  HaloRays,
  TumpalRow,
} from "@/components/ui/svg-motifs";
import type { LanguageCode } from "@/lib/languages";

type MonumentArtProps = {
  languageCode: LanguageCode;
  className?: string;
};

/** Puncak monumen yang menjulang di atas badan sidebar (Tugu Yogyakarta / Tugu Kujang). */
export function MonumentCrown({
  languageCode,
  className = "w-full",
}: MonumentArtProps) {
  return languageCode === "jv" ? (
    <TuguJogjaCrown className={className} />
  ) : (
    <TuguKujangCrown className={className} />
  );
}

/** Umpak / alas bertingkat yang menempel rata di dasar layar. */
export function MonumentPedestal({
  languageCode,
  className = "w-full",
}: MonumentArtProps) {
  return languageCode === "jv" ? (
    <TuguJogjaPedestal className={className} />
  ) : (
    <TuguKujangPedestal className={className} />
  );
}

function TuguJogjaCrown({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 188 122"
      aria-hidden="true"
      className={`block overflow-visible ${className}`}
      fill="none"
    >
      <HaloRays
        centerX={94}
        centerY={40}
        innerRadius={36}
        outerRadius={46}
        count={18}
        className="stroke-gold-light"
        strokeWidth={2.5}
      />
      <circle cx="94" cy="40" r="32" className="fill-gold-light/35" />
      <circle cx="94" cy="40" r="22" className="fill-gold-light/30" />

      <g strokeWidth="2.2" strokeLinejoin="round" className="stroke-heading">
        {/* Puncak emas golong-gilig Tugu Yogyakarta yang proporsional terhadap pilar 188px */}
        <circle cx="94" cy="8" r="4.2" className="fill-gold" />
        <path d="M94 12 L106 46 H82 L94 12 Z" className="fill-gold" />
        <rect
          x="76"
          y="45"
          width="36"
          height="8"
          rx="3"
          className="fill-gold-light"
        />

        {/* Leher tugu bertingkat dengan ornamen emas tengah */}
        <path d="M72 53 H116 L126 84 H62 L72 53 Z" className="fill-card" />
        <rect
          x="85"
          y="59"
          width="18"
          height="20"
          rx="2.5"
          className="fill-gold"
        />
        <circle cx="94" cy="69" r="3.5" className="fill-gold-light" />
        <line
          x1="70"
          y1="67"
          x2="118"
          y2="67"
          strokeWidth="1.8"
          className="stroke-border-deco"
        />

        {/* Kuncup antefiks di sudut lis memberi siluet bertingkat khas bangunan Jawa */}
        <FinialBud centerX={54} baseY={84} className="fill-gold-light" />
        <FinialBud centerX={134} baseY={84} className="fill-gold-light" />
        <FinialBud centerX={27} baseY={96} className="fill-gold" />
        <FinialBud centerX={161} baseY={96} className="fill-gold" />

        {/* Mahkota lis bertingkat yang menyatu halus ke bahu pilar */}
        <path d="M46 84 H142 L154 96 H34 L46 84 Z" className="fill-gold" />
        <rect
          x="20"
          y="96"
          width="148"
          height="11"
          rx="3"
          className="fill-surface"
        />
        <path d="M8 107 H180 L186 122 H2 L8 107 Z" className="fill-highlight" />
      </g>

      <TumpalRow
        startX={24}
        endX={164}
        count={14}
        baseY={97.5}
        height={7}
        pointsDown
        className="fill-border-deco"
      />
      <BeadRow
        startX={14}
        endX={174}
        count={16}
        centerY={114.5}
        radius={2}
        className="fill-accent-brown/70"
      />
    </svg>
  );
}

function TuguKujangCrown({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 188 134"
      aria-hidden="true"
      className={`block overflow-visible ${className}`}
      fill="none"
    >
      <HaloRays
        centerX={94}
        centerY={48}
        innerRadius={40}
        outerRadius={52}
        count={18}
        className="stroke-gold-light"
        strokeWidth={2.5}
      />
      <circle cx="94" cy="48" r="36" className="fill-gold-light/35" />
      <circle cx="94" cy="48" r="24" className="fill-gold-light/30" />

      <g strokeWidth="2.2" strokeLinejoin="round" className="stroke-heading">
        {/* Bilah Kujang emas gagah menjulang di puncak Tugu Kujang Bogor */}
        <path
          d="M100 6 C76 20 71 45 83 66 C75 71 76 81 89 84 L94 94 L104 91 L99 79 C116 67 118 35 100 6 Z"
          className="fill-gold"
        />
        <path
          d="M97 17 C86 28 84 46 90 62"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="stroke-gold-light"
        />
        <circle cx="91" cy="38" r="2.6" className="fill-heading" />
        <circle cx="92" cy="48" r="2.6" className="fill-heading" />
        <circle cx="93" cy="58" r="2.6" className="fill-heading" />

        {/* Dudukan lotus emas Kujang */}
        <path
          d="M64 90 Q94 80 124 90 L118 100 H70 L64 90 Z"
          className="fill-accent-brown"
        />
        <path
          d="M74 97 Q79 88 84 97 M89 96 Q94 86 99 96 M104 97 Q109 88 114 97"
          strokeWidth="1.8"
          strokeLinecap="round"
          className="stroke-gold-light"
        />

        {/* Kuncup antefiks di sudut lis menggemakan bentuk bilah Kujang */}
        <FinialBud centerX={46} baseY={100} className="fill-gold" />
        <FinialBud centerX={142} baseY={100} className="fill-gold" />
        <FinialBud centerX={15} baseY={113} className="fill-gold-light" />
        <FinialBud centerX={173} baseY={113} className="fill-gold-light" />

        {/* Mahkota batu bertingkat menyatu ke bahu pilar */}
        <path
          d="M36 100 H152 L166 113 H22 L36 100 Z"
          className="fill-surface-strong"
        />
        <path d="M8 113 H180 L186 134 H2 L8 113 Z" className="fill-surface" />
        <path
          d="M28 123.5 H160"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-gold"
        />
      </g>

      <TumpalRow
        startX={30}
        endX={158}
        count={12}
        baseY={111.5}
        height={7}
        className="fill-border-deco"
      />
    </svg>
  );
}

function TuguJogjaPedestal({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 188 32"
      aria-hidden="true"
      className={`block overflow-visible ${className}`}
      fill="none"
    >
      <g strokeWidth="2.2" strokeLinejoin="round" className="stroke-heading">
        <path d="M6 0 H182 L187 15 H1 L6 0 Z" className="fill-surface-strong" />
        <path d="M0 15 H188 V32 H0 Z" className="fill-map-mid" />
        <line
          x1="22"
          y1="7.5"
          x2="166"
          y2="7.5"
          strokeWidth="2"
          className="stroke-gold"
        />
      </g>
      <BeadRow
        startX={8}
        endX={180}
        count={14}
        centerY={23.5}
        radius={2.4}
        className="fill-gold-light"
      />
    </svg>
  );
}

function TuguKujangPedestal({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 188 32"
      aria-hidden="true"
      className={`block overflow-visible ${className}`}
      fill="none"
    >
      <g strokeWidth="2.2" strokeLinejoin="round" className="stroke-heading">
        <path d="M8 0 H180 L186 15 H2 L8 0 Z" className="fill-accent-brown" />
        <path d="M0 15 H188 V32 H0 Z" className="fill-primary" />
        <line
          x1="24"
          y1="23.5"
          x2="164"
          y2="23.5"
          strokeWidth="2"
          strokeLinecap="round"
          className="stroke-gold"
        />
      </g>
      <TumpalRow
        startX={14}
        endX={174}
        count={16}
        baseY={1.5}
        height={7}
        pointsDown
        className="fill-gold/70"
      />
    </svg>
  );
}
