import type { CSSProperties } from "react";

const REVEAL_STAGGER_MS = 85;

/** Jeda muncul tiap bagian, supaya isi surat tampil bergiliran dari atas ke bawah. */
export function revealStyle(order: number, startMs: number): CSSProperties {
  return { animationDelay: `${startMs + order * REVEAL_STAGGER_MS}ms` };
}
