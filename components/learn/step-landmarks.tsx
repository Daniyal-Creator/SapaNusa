import type { ReactNode } from "react";
import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus } from "@/lib/learning-path";

type LandmarkSpec = {
  name: string;
  render: () => ReactNode;
};

const LANDMARKS_BY_LANGUAGE: Record<LanguageCode, readonly LandmarkSpec[]> = {
  jv: [
    { name: "Candi Borobudur", render: () => <BorobudurArt /> },
    { name: "Candi Prambanan", render: () => <PrambananArt /> },
    { name: "Tugu Yogyakarta", render: () => <TuguJogjaArt /> },
    { name: "Rumah Joglo", render: () => <JogloArt /> },
    { name: "Gunungan Wayang", render: () => <GununganArt /> },
  ],
  su: [
    { name: "Gedung Sate", render: () => <GedungSateArt /> },
    { name: "Tangkuban Perahu", render: () => <TangkubanPerahuArt /> },
    { name: "Angklung", render: () => <AngklungArt /> },
    { name: "Rumah Julang Ngapak", render: () => <JulangNgapakArt /> },
    { name: "Kujang Sunda", render: () => <KujangArt /> },
  ],
};

const STATUS_CLASSES: Record<LessonStatus, string> = {
  locked: "opacity-45 saturate-[0.3] scale-95",
  current: "opacity-100 scale-105 drop-shadow-[0_6px_12px_rgb(110_50_5/0.16)]",
  completed: "opacity-100 scale-100",
};

type StepLandmarkProps = {
  languageCode: LanguageCode;
  stepIndex: number;
  status: LessonStatus;
  className?: string;
};

export function StepLandmark({
  languageCode,
  stepIndex,
  status,
  className = "",
}: StepLandmarkProps) {
  const list = LANDMARKS_BY_LANGUAGE[languageCode];
  const landmark = list[stepIndex % list.length];

  return (
    <div
      title={landmark.name}
      aria-hidden="true"
      className={`transition-opacity duration-300 ease-standard ${STATUS_CLASSES[status]} ${className}`}
    >
      <svg viewBox="0 0 120 96" className="h-auto w-full overflow-visible">
        {status === "current" && (
          <circle cx="60" cy="46" r="36" className="fill-gold-light/40" />
        )}
        <ellipse
          cx="60"
          cy="84"
          rx="42"
          ry="7.5"
          className="fill-surface-strong/85"
        />
        {landmark.render()}
        {status === "completed" && <CompletedSparkles />}
      </svg>
    </div>
  );
}

function CompletedSparkles() {
  return (
    <g className="fill-gold">
      <path d="M22 24 L24 18 L26 24 L32 26 L26 28 L24 34 L22 28 L16 26 Z" />
      <path d="M98 18 L99.5 14 L101 18 L105 19.5 L101 21 L99.5 25 L98 21 L94 19.5 Z" />
      <circle cx="92" cy="36" r="2.2" className="fill-border-deco" />
    </g>
  );
}

function BorobudurArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <circle
        cx="84"
        cy="26"
        r="13"
        stroke="none"
        className="fill-gold-light"
      />
      <rect
        x="18"
        y="68"
        width="84"
        height="14"
        rx="2.5"
        className="fill-map-mid"
      />
      <rect
        x="27"
        y="55"
        width="66"
        height="13"
        rx="2.5"
        className="fill-border-deco"
      />
      <rect
        x="37"
        y="43"
        width="46"
        height="12"
        rx="2"
        className="fill-highlight"
      />
      <rect
        x="54"
        y="55"
        width="12"
        height="27"
        className="fill-surface-strong"
      />
      <line x1="54" y1="64" x2="66" y2="64" />
      <line x1="54" y1="73" x2="66" y2="73" />
      <path
        d="M48 43 Q48 24 60 20 Q72 24 72 43 Z"
        className="fill-accent-brown"
      />
      <rect
        x="57.5"
        y="10"
        width="5"
        height="11"
        rx="2"
        className="fill-gold"
      />
      <path d="M31 55 Q31 46 37 44 Q43 46 43 55 Z" className="fill-primary" />
      <path d="M77 55 Q77 46 83 44 Q89 46 89 55 Z" className="fill-primary" />
    </g>
  );
}

function PrambananArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <path
        d="M24 82 L28 48 L34 32 L40 48 L44 82 Z"
        className="fill-border-deco"
      />
      <path
        d="M76 82 L80 48 L86 32 L92 48 L96 82 Z"
        className="fill-border-deco"
      />
      <path
        d="M44 82 L49 38 L55 18 L60 10 L65 18 L71 38 L76 82 Z"
        className="fill-accent-brown"
      />
      <line x1="48" y1="54" x2="72" y2="54" />
      <line x1="50" y1="40" x2="70" y2="40" />
      <line x1="53" y1="28" x2="67" y2="28" />
      <rect
        x="55"
        y="64"
        width="10"
        height="18"
        rx="1.5"
        className="fill-heading"
      />
    </g>
  );
}

function TuguJogjaArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <rect
        x="26"
        y="74"
        width="68"
        height="8"
        rx="2"
        className="fill-map-mid"
      />
      <rect
        x="38"
        y="63"
        width="44"
        height="11"
        rx="2"
        className="fill-surface"
      />
      <path d="M47 63 L50 28 H70 L73 63 Z" className="fill-card" />
      <rect
        x="55"
        y="34"
        width="10"
        height="24"
        rx="1.5"
        className="fill-gold-light"
      />
      <rect
        x="46"
        y="24"
        width="28"
        height="5"
        rx="1.5"
        className="fill-gold"
      />
      <path d="M53 24 L60 10 L67 24 Z" className="fill-gold" />
      <circle cx="60" cy="8" r="2.5" className="fill-primary" />
    </g>
  );
}

function JogloArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <rect
        x="20"
        y="76"
        width="80"
        height="6"
        rx="2"
        className="fill-map-mid"
      />
      <rect x="30" y="54" width="60" height="22" className="fill-surface" />
      <rect
        x="52"
        y="60"
        width="16"
        height="16"
        rx="1.5"
        className="fill-primary"
      />
      <line x1="38" y1="54" x2="38" y2="76" />
      <line x1="82" y1="54" x2="82" y2="76" />
      <path d="M16 56 L36 40 H84 L104 56 Z" className="fill-accent-brown" />
      <path d="M36 40 L52 16 H68 L84 40 Z" className="fill-primary" />
      <line
        x1="50"
        y1="16"
        x2="70"
        y2="16"
        strokeWidth="3"
        className="stroke-gold"
      />
    </g>
  );
}

function GununganArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <path
        d="M60 8 C38 26 26 50 24 82 H96 C94 50 82 26 60 8 Z"
        className="fill-primary"
      />
      <path
        d="M60 20 C46 34 38 52 36 74 H84 C82 52 74 34 60 20 Z"
        className="fill-accent-brown stroke-gold"
      />
      <line x1="60" y1="30" x2="60" y2="68" className="stroke-gold" />
      <path
        d="M60 44 Q48 40 45 32 M60 44 Q72 40 75 32 M60 56 Q47 54 44 46 M60 56 Q73 54 76 46"
        fill="none"
        strokeLinecap="round"
        className="stroke-gold-light"
      />
      <rect
        x="52"
        y="64"
        width="16"
        height="10"
        rx="1.5"
        className="fill-gold"
      />
    </g>
  );
}

function GedungSateArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <rect x="18" y="54" width="84" height="28" rx="2" className="fill-card" />
      <path d="M14 54 L26 42 H94 L106 54 Z" className="fill-accent-brown" />
      <path d="M26 74 V64 Q30 60 34 64 V74 Z" className="fill-surface-strong" />
      <path d="M86 74 V64 Q90 60 94 64 V74 Z" className="fill-surface-strong" />
      <rect
        x="46"
        y="34"
        width="28"
        height="48"
        rx="1.5"
        className="fill-surface"
      />
      <path d="M41 36 L60 24 L79 36 Z" className="fill-primary" />
      <path d="M53 82 V64 Q60 58 67 64 V82 Z" className="fill-primary" />
      <line x1="60" y1="8" x2="60" y2="24" strokeWidth="2.5" />
      <circle cx="60" cy="12" r="2.2" className="fill-gold" />
      <circle cx="60" cy="17.5" r="2.2" className="fill-gold" />
    </g>
  );
}

function TangkubanPerahuArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <circle
        cx="86"
        cy="24"
        r="11"
        stroke="none"
        className="fill-gold-light"
      />
      <path
        d="M46 34 Q54 24 64 28 Q72 22 78 32"
        fill="none"
        strokeLinecap="round"
        className="stroke-border-deco"
      />
      <path d="M14 82 L38 40 L84 40 L106 82 Z" className="fill-success" />
      <path d="M22 82 L44 50 L62 60 L78 48 L98 82 Z" className="fill-map-mid" />
      <path d="M42 40 H80 L74 47 H48 Z" className="fill-highlight" />
    </g>
  );
}

function AngklungArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <rect
        x="26"
        y="74"
        width="68"
        height="8"
        rx="3"
        className="fill-primary"
      />
      <line
        x1="34"
        y1="22"
        x2="34"
        y2="74"
        strokeWidth="3.5"
        className="stroke-accent-brown"
      />
      <line
        x1="86"
        y1="22"
        x2="86"
        y2="74"
        strokeWidth="3.5"
        className="stroke-accent-brown"
      />
      <line
        x1="28"
        y1="24"
        x2="92"
        y2="24"
        strokeWidth="3.5"
        className="stroke-accent-brown"
      />
      <line
        x1="30"
        y1="50"
        x2="90"
        y2="50"
        strokeWidth="2.5"
        className="stroke-map-mid"
      />
      <path d="M44 74 V26 L53 33 V74 Z" className="fill-gold-light" />
      <path d="M62 74 V16 L72 24 V74 Z" className="fill-gold" />
      <path
        d="M94 34 Q100 38 94 44 M100 30 Q108 38 100 48"
        fill="none"
        strokeLinecap="round"
        className="stroke-border-deco"
      />
    </g>
  );
}

function JulangNgapakArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <rect x="34" y="74" width="6" height="8" className="fill-primary" />
      <rect x="80" y="74" width="6" height="8" className="fill-primary" />
      <rect
        x="30"
        y="50"
        width="60"
        height="24"
        rx="2"
        className="fill-surface"
      />
      <rect
        x="53"
        y="57"
        width="14"
        height="17"
        rx="1.5"
        className="fill-primary"
      />
      <path
        d="M12 52 L34 40 L60 22 L86 40 L108 52 L84 52 L60 34 L36 52 Z"
        className="fill-accent-brown"
      />
      <path d="M34 40 L60 22 L86 40 H34 Z" className="fill-primary" />
      <line
        x1="54"
        y1="12"
        x2="64"
        y2="24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="66"
        y1="12"
        x2="56"
        y2="24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  );
}

function KujangArt() {
  return (
    <g strokeWidth="2" strokeLinejoin="round" className="stroke-heading">
      <path
        d="M20 76 C14 76 14 64 24 63 C22 54 36 50 44 58 C50 48 70 48 76 58 C84 50 98 54 96 63 C106 64 106 76 96 76 Z"
        className="fill-highlight stroke-border-deco"
      />
      <path
        d="M64 12 C48 22 44 40 52 54 C46 58 46 66 56 68 L62 82 L70 80 L65 65 C76 56 76 34 64 12 Z"
        className="fill-gold"
      />
      <circle cx="58" cy="36" r="2.2" className="fill-heading" />
      <circle cx="59" cy="44" r="2.2" className="fill-heading" />
      <circle cx="60" cy="52" r="2.2" className="fill-heading" />
    </g>
  );
}
