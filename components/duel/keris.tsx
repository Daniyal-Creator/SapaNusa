import { useId } from "react";
import {
  KERIS_BLADE_PATH,
  KERIS_BLADE_STOPS,
  KERIS_GANJA,
  KERIS_GOLD_OUTLINE,
  KERIS_HILT,
  KERIS_OUTLINE,
  KERIS_PAMOR,
  KERIS_SELUT,
  KERIS_STROKE_WIDTH,
  KERIS_VIEWBOX,
} from "@/components/nusa/keris-art";

type KerisProps = {
  className?: string;
};

// Keris berlekuk dengan hulu kayu dan ganja emas, menghadap ke kanan. Hiasan saja (aria-hidden).
export function Keris({ className = "" }: KerisProps) {
  const bladeGradientId = useId();

  return (
    <svg
      viewBox={`0 0 ${KERIS_VIEWBOX.width} ${KERIS_VIEWBOX.height}`}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bladeGradientId} x1="0" y1="0" x2="0" y2="1">
          {KERIS_BLADE_STOPS.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stop.color}
            />
          ))}
        </linearGradient>
      </defs>
      <path
        d={KERIS_BLADE_PATH}
        fill={`url(#${bladeGradientId})`}
        stroke={KERIS_OUTLINE}
        strokeWidth={KERIS_STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <path
        d={KERIS_PAMOR.path}
        fill="none"
        stroke={KERIS_PAMOR.color}
        strokeWidth={KERIS_PAMOR.width}
        strokeLinecap="round"
      />
      <path
        d={KERIS_GANJA.path}
        fill={KERIS_GANJA.color}
        stroke={KERIS_GOLD_OUTLINE}
        strokeWidth={KERIS_STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <rect
        x={KERIS_SELUT.x}
        y={KERIS_SELUT.y}
        width={KERIS_SELUT.width}
        height={KERIS_SELUT.height}
        rx={KERIS_SELUT.radius}
        fill={KERIS_SELUT.color}
        stroke={KERIS_GOLD_OUTLINE}
        strokeWidth={KERIS_STROKE_WIDTH}
      />
      <path
        d={KERIS_HILT.path}
        fill={KERIS_HILT.color}
        stroke={KERIS_OUTLINE}
        strokeWidth={KERIS_STROKE_WIDTH}
        strokeLinejoin="round"
      />
      <path
        d={KERIS_HILT.grainPath}
        fill="none"
        stroke={KERIS_HILT.grainColor}
        strokeWidth={KERIS_HILT.grainWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}
