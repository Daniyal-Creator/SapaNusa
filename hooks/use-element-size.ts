"use client";

import { useCallback, useState } from "react";
import type { ElementSize } from "@/lib/map/map-zoom";

const UNMEASURED_SIZE: ElementSize = { width: 0, height: 0 };

// Mengukur ukuran elemen di layar dan memperbaruinya setiap kali ukurannya berubah.
export function useElementSize<TElement extends Element>() {
  const [size, setSize] = useState<ElementSize>(UNMEASURED_SIZE);

  const measureRef = useCallback((element: TElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { measureRef, size };
}
