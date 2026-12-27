import { useEffect, useRef, type RefObject } from "react";

/**
 * Saat isi elemen berganti, halaman digulir ke awal elemen bila awalnya sudah terlewat.
 * Pengguna yang sudah melewati seluruh elemen (misalnya membaca footer) tidak ditarik kembali.
 */
export function useKeepStartInView(
  elementRef: RefObject<HTMLElement | null>,
  contentKey: number,
) {
  const shownContentKey = useRef(contentKey);

  useEffect(() => {
    if (shownContentKey.current === contentKey) return;
    shownContentKey.current = contentKey;
    const bounds = elementRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const isBeingRead = bounds.top < 0 && bounds.bottom > 0;
    if (isBeingRead) elementRef.current?.scrollIntoView({ block: "start" });
  }, [elementRef, contentKey]);
}
