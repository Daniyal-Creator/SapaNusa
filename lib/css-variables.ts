import type { CSSProperties } from "react";

/** Gaya inline yang juga membawa variabel CSS kustom, misalnya `--parallax-distance`. */
export type CssVariables = CSSProperties & Record<`--${string}`, string>;
