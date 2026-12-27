import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import {
  SAVING_CYCLE_MS,
  type SavingStatus,
} from "@/lib/saving-scene/scene-script";

type SaveOutcome = { isSaved: boolean; isFailed: boolean };

/**
 * Status penyimpanan untuk animasi Nusa. Hasil baru boleh tampil setelah server menyatakan
 * tersimpan dan animasinya sempat berputar satu siklus; kegagalan langsung tampil.
 */
export function useSavingStatus({ isSaved, isFailed }: SaveOutcome): {
  status: SavingStatus;
  canShowResult: boolean;
} {
  const [hasPlayedCycle, setHasPlayedCycle] = useState(false);

  // Percobaan ulang memulai siklus dari awal.
  useEffect(() => {
    if (isFailed) return;
    const cycleMs = prefersReducedMotion() ? 0 : SAVING_CYCLE_MS;
    const timeoutId = setTimeout(() => setHasPlayedCycle(true), cycleMs);
    return () => {
      clearTimeout(timeoutId);
      setHasPlayedCycle(false);
    };
  }, [isFailed]);

  return {
    status: isFailed ? "error" : isSaved ? "success" : "saving",
    canShowResult: isSaved && hasPlayedCycle,
  };
}
