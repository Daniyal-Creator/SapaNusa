"use client";

import {
  type RefObject,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  clampUnitIndex,
  findNearestIndex,
  getScrollProgress,
  getUnitProgress,
  resolveActiveUnitIndex,
  WIDE_LAYOUT_QUERY,
} from "@/lib/learning-journey";
import { prefersReducedMotion } from "@/lib/reduced-motion";

/** Variabel CSS 0–1 yang dibaca latar budaya untuk efek paralaks. */
export const JOURNEY_PROGRESS_VARIABLE = "--journey-progress";

function subscribeWideLayout(callback: () => void): () => void {
  const mediaQuery = window.matchMedia(WIDE_LAYOUT_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getWideLayoutSnapshot(): boolean {
  return window.matchMedia(WIDE_LAYOUT_QUERY).matches;
}

function getServerWideLayoutSnapshot(): boolean {
  return false;
}

type ActiveUnitParams = {
  rootRef: RefObject<HTMLElement | null>;
  scrollerRef: RefObject<HTMLElement | null>;
  panelRefs: RefObject<Array<HTMLElement | null>>;
  initialIndex: number;
  unitCount: number;
};

type ActiveUnitResult = {
  activeIndex: number;
  goToUnit: (index: number) => void;
};

/** Lacak unit aktif: mengikuti geser mendatar di layar lebar, dan berpindah satu unit per tampilan di layar sempit. */
export function useActiveUnit({
  rootRef,
  scrollerRef,
  panelRefs,
  initialIndex,
  unitCount,
}: ActiveUnitParams): ActiveUnitResult {
  const isWide = useSyncExternalStore(
    subscribeWideLayout,
    getWideLayoutSnapshot,
    getServerWideLayoutSnapshot,
  );
  const [wideIndex, setWideIndex] = useState(initialIndex);
  const [compactSelection, setCompactSelection] = useState<number | null>(null);

  const activeIndex = resolveActiveUnitIndex({
    isWide,
    wideIndex,
    compactSelection,
    initialIndex,
    unitCount,
  });

  const activeIndexRef = useRef(activeIndex);
  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Pertahankan unit yang sama saat ukuran layar berpindah melewati batas `lg`.
  useEffect(() => {
    const mediaQuery = window.matchMedia(WIDE_LAYOUT_QUERY);
    const syncAcrossBreakpoint = (event: MediaQueryListEvent) => {
      const current = activeIndexRef.current;
      if (event.matches) {
        const scroller = scrollerRef.current;
        const panel = panelRefs.current[current];
        if (scroller && panel) scroller.scrollLeft = panel.offsetLeft;
      } else {
        setCompactSelection(current);
      }
    };
    mediaQuery.addEventListener("change", syncAcrossBreakpoint);
    return () => mediaQuery.removeEventListener("change", syncAcrossBreakpoint);
  }, [scrollerRef, panelRefs]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || isWide) return;
    root.style.setProperty(
      JOURNEY_PROGRESS_VARIABLE,
      String(getUnitProgress(activeIndex, unitCount)),
    );
  }, [rootRef, isWide, activeIndex, unitCount]);

  useEffect(() => {
    if (!isWide) return;
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    if (!root || !scroller) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const panels = panelRefs.current.filter(
        (panel): panel is HTMLElement => panel !== null,
      );
      if (panels.length === 0) return;
      const scrollerRect = scroller.getBoundingClientRect();
      const safeStart = Number.parseFloat(
        getComputedStyle(scroller).scrollPaddingLeft,
      );
      const target =
        (scrollerRect.left + (safeStart || 0) + scrollerRect.right) / 2;
      const centers = panels.map((panel) => {
        const rect = panel.getBoundingClientRect();
        return rect.left + rect.width / 2;
      });
      const nearestIndex = findNearestIndex(centers, target);
      const progress = getScrollProgress(
        scroller.scrollLeft,
        scroller.scrollWidth - scroller.clientWidth,
      );

      root.style.setProperty(JOURNEY_PROGRESS_VARIABLE, String(progress));
      setWideIndex(nearestIndex);
    };

    const scheduleMeasure = () => {
      if (frame === 0) frame = requestAnimationFrame(measure);
    };

    scheduleMeasure();
    scroller.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, [rootRef, scrollerRef, panelRefs, isWide]);

  function goToUnit(index: number) {
    const targetIndex = clampUnitIndex(index, unitCount);
    if (!isWide) {
      setCompactSelection(targetIndex);
      return;
    }
    const scroller = scrollerRef.current;
    const panel = panelRefs.current[targetIndex];
    if (!scroller || !panel) return;
    const targetLeft =
      scroller.scrollLeft +
      (panel.getBoundingClientRect().left -
        scroller.getBoundingClientRect().left);
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
  }

  return { activeIndex, goToUnit };
}
