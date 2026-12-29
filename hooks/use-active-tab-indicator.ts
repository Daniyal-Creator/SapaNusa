"use client";

import { type RefObject, useEffect, useState } from "react";

export type TabIndicatorBox = {
  left: number;
  width: number;
  /** false saat tidak ada tab aktif di daftar; posisi terakhir disimpan supaya penanda memudar di tempat. */
  isVisible: boolean;
  /** false pada penempatan pertama, supaya penanda tidak meluncur dari ujung kiri saat halaman dibuka. */
  canSlide: boolean;
};

const ACTIVE_TAB_SELECTOR = '[aria-current="location"]';

function placeIndicator(
  previous: TabIndicatorBox | null,
  activeTab: HTMLElement | null,
): TabIndicatorBox | null {
  if (!activeTab) return previous && { ...previous, isVisible: false };
  return {
    left: activeTab.offsetLeft,
    width: activeTab.offsetWidth,
    isVisible: true,
    canSlide: previous !== null,
  };
}

// Mengukur letak tab aktif di dalam daftar, supaya satu penanda bisa bergeser ke tab itu
// alih-alih tiap tab menyalakan latarnya sendiri. Diukur ulang saat tab aktif atau lebar daftar berubah.
export function useActiveTabIndicator(
  listRef: RefObject<HTMLElement | null>,
  activeKey: string | undefined,
): TabIndicatorBox | null {
  const [box, setBox] = useState<TabIndicatorBox | null>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    function measure() {
      const activeTab =
        list?.querySelector<HTMLElement>(ACTIVE_TAB_SELECTOR) ?? null;
      setBox((previous) => placeIndicator(previous, activeTab));
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [listRef, activeKey]);

  return box;
}
