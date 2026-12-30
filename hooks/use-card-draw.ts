import { useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { REDUCED_MOTION_QUERY } from "@/lib/reduced-motion";

// Jeda antarsorotan saat undian, cukup cepat supaya terasa seperti kartu dikocok.
const DRAW_HOP_MS = 190;

/**
 * Menjalankan urutan undian kartu satu langkah demi satu langkah.
 * Mengembalikan kartu yang sedang disorot dan apakah undian masih berjalan.
 */
export function useCardDraw(sequence: readonly string[]) {
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [hop, setHop] = useState(0);
  const lastHop = Math.max(sequence.length - 1, 0);
  const shownHop = isReducedMotion ? lastHop : Math.min(hop, lastHop);

  useEffect(() => {
    if (shownHop >= lastHop) return;
    const timer = window.setTimeout(() => setHop(shownHop + 1), DRAW_HOP_MS);
    return () => window.clearTimeout(timer);
  }, [shownHop, lastHop]);

  return {
    highlightedCardId: sequence[shownHop] ?? null,
    isDrawing: shownHop < lastHop,
  };
}
