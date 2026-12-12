"use client";

import { useEffect, useState } from "react";

// Hanya bagian tengah layar yang dihitung, jadi area dianggap "sedang dilihat" saat menutupi tengah layar.
const VIEWPORT_CENTER_BAND = "-45% 0px -45% 0px";

// Bernilai true setelah salah satu elemen yang cocok dengan selector berada di tengah layar lebih lama dari dwellMs.
export function useHideAfterDwell(selector: string, dwellMs: number) {
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const zones = document.querySelectorAll(selector);
    if (zones.length === 0) return;

    const visibleZones = new Set<Element>();
    let dwellTimeoutId: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleZones.add(entry.target);
          else visibleZones.delete(entry.target);
        }
        clearTimeout(dwellTimeoutId);
        if (visibleZones.size > 0) {
          dwellTimeoutId = setTimeout(() => setIsHidden(true), dwellMs);
        } else {
          setIsHidden(false);
        }
      },
      { rootMargin: VIEWPORT_CENTER_BAND },
    );

    zones.forEach((zone) => observer.observe(zone));
    return () => {
      observer.disconnect();
      clearTimeout(dwellTimeoutId);
    };
  }, [selector, dwellMs]);

  return isHidden;
}
