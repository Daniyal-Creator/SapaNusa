import type { ReactNode } from "react";
import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus } from "@/lib/learning-path";
import {
  BorobudurArt,
  GununganArt,
  JogloArt,
  PrambananArt,
  TuguJogjaArt,
} from "./landmarks/java-landmarks";
import { GrassTufts, Island } from "./landmarks/landmark-details";
import styles from "./landmarks/landmarks.module.css";
import {
  AngklungArt,
  GedungSateArt,
  JulangNgapakArt,
  KujangArt,
  TangkubanPerahuArt,
} from "./landmarks/sunda-landmarks";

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
  locked: `opacity-55 saturate-[0.3] scale-95 ${styles.still}`,
  current: "opacity-100 scale-105 drop-shadow-[0_6px_12px_rgb(110_50_5/0.16)]",
  completed: "opacity-100 scale-100",
};

// Sudut depan pulau rumput di dalam viewBox; semua gambar isometrik dihitung dari titik ini.
const ISLAND_FRONT_CORNER = "translate(60 90)";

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
      className={`transition-opacity duration-300 ease-standard ${styles.scene} ${STATUS_CLASSES[status]} ${className}`}
    >
      <svg viewBox="0 0 120 96" className="h-auto w-full overflow-visible">
        {status === "current" && (
          <circle cx="60" cy="46" r="42" className="fill-gold-light/40" />
        )}
        <g transform={ISLAND_FRONT_CORNER}>
          <Island />
          {landmark.render()}
          <GrassTufts />
        </g>
        {status === "completed" && <CompletedSparkles />}
      </svg>
    </div>
  );
}

function CompletedSparkles() {
  return (
    <g className="fill-gold">
      <path
        d="M29 15L30.5 10L32 15L37 16.5L32 18L30.5 23L29 18L24 16.5Z"
        className={styles.twinkle}
      />
      <path
        d="M104 18L105.5 14L107 18L111 19.5L107 21L105.5 25L104 21L100 19.5Z"
        className={styles.twinkle}
      />
      <circle cx="101" cy="34" r="2.2" className="fill-border-deco" />
    </g>
  );
}
