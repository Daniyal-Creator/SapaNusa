import { useId } from "react";

// Pemisah bermotif tumpal (deret segitiga khas tepi kain batik), pengganti garis lurus antar bagian.
export function PatternDivider() {
  const patternId = useId();

  return (
    <svg aria-hidden="true" className="block h-5 w-full">
      <defs>
        <pattern
          id={patternId}
          width="28"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 20 14 4l14 16Z" className="fill-highlight" />
          <path
            d="M14 9v7"
            strokeWidth="2"
            strokeLinecap="round"
            className="stroke-border-deco"
          />
          <circle cx="14" cy="4" r="2" className="fill-border-deco" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
