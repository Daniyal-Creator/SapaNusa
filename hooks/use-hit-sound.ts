import { useEffect } from "react";
import { playHitSound } from "@/lib/sound/hit-sound";

/** Memutar bunyi benturan tepat saat serangan mengenai lawan; hitKey baru menandai serangan baru. */
export function useHitSound(hitKey: string | null, impactDelayMs: number) {
  useEffect(() => {
    if (hitKey === null) return;
    const timeoutId = setTimeout(playHitSound, impactDelayMs);
    return () => clearTimeout(timeoutId);
  }, [hitKey, impactDelayMs]);
}
