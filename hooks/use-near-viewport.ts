"use client";

import { useCallback, useState } from "react";

// Mulai memuat sedikit sebelum elemen terlihat supaya video sudah jalan saat pengguna sampai.
const PRELOAD_MARGIN = "300px";

/** Bernilai true sejak elemen pertama kali mendekati layar, lalu tidak kembali false. */
export function useNearViewport<TElement extends Element>() {
  const [isNear, setIsNear] = useState(false);

  const observeRef = useCallback((element: TElement | null) => {
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { observeRef, isNear };
}
