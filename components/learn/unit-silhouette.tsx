import type { ReactNode } from "react";
import type { UnitTheme } from "@/lib/unit-theme";

const SILHOUETTE_ART: Record<UnitTheme, () => ReactNode> = {
  greeting: GreetingArt,
  family: FamilyArt,
  food: FoodArt,
  pattern: KawungPatternArt,
};

type UnitSilhouetteProps = {
  theme: UnitTheme;
  className?: string;
};

// Hiasan latar saja: warnanya sengaja pudar agar jalur belajar tetap mudah dibaca.
export function UnitSilhouette({ theme, className = "" }: UnitSilhouetteProps) {
  const renderArt = SILHOUETTE_ART[theme];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 100"
      className={`pointer-events-none fill-current ${className}`}
    >
      {renderArt()}
    </svg>
  );
}

function GreetingArt() {
  return (
    <>
      <path
        d="M14 14h56a10 10 0 0 1 10 10v26a10 10 0 0 1-10 10H38l-14 12v-12H14A10 10 0 0 1 4 50V24a10 10 0 0 1 10-10Zm12 25a5 5 0 1 0 0 .1Zm16 0a5 5 0 1 0 0 .1Zm16 0a5 5 0 1 0 0 .1Z"
        fillRule="evenodd"
      />
      <path d="M62 52h44a10 10 0 0 1 10 10v18a10 10 0 0 1-10 10h-4v10l-12-10H62a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10Z" />
    </>
  );
}

function FamilyArt() {
  return (
    <>
      <circle cx="32" cy="20" r="11" />
      <path d="M14 100V54a18 18 0 0 1 36 0v46Z" />
      <circle cx="88" cy="22" r="10" />
      <path d="M70 100l6-44a12 12 0 0 1 24 0l6 44Z" />
      <circle cx="60" cy="50" r="8" />
      <path d="M48 100V76a12 12 0 0 1 24 0v24Z" />
    </>
  );
}

function FoodArt() {
  return (
    <>
      <path d="M60 10 92 78H28Z" />
      <path
        d="M54 4c-4 4 4 8 0 12m12-12c-4 4 4 8 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="60" cy="84" rx="56" ry="10" />
      <ellipse cx="14" cy="70" rx="10" ry="6" />
      <ellipse cx="106" cy="70" rx="10" ry="6" />
    </>
  );
}

function KawungPatternArt() {
  return (
    <>
      <ellipse cx="60" cy="28" rx="12" ry="22" />
      <ellipse cx="60" cy="72" rx="12" ry="22" />
      <ellipse cx="38" cy="50" rx="22" ry="12" />
      <ellipse cx="82" cy="50" rx="22" ry="12" />
      <circle cx="16" cy="12" r="5" />
      <circle cx="104" cy="88" r="5" />
    </>
  );
}
