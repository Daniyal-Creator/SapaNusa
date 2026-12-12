"use client";

import { type RefObject, useEffect, useState } from "react";
import {
  easeTowards,
  getPoseForScroll,
  getScrollProgress,
  type ScrollPose,
} from "@/lib/scroll-mascot";

const IDLE_AFTER_SCROLL_MS = 600;
const FOLLOW_SMOOTHING = 0.18;
const PROGRESS_PROPERTY = "--scroll-progress";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function readProgress() {
  return getScrollProgress(
    window.scrollY,
    document.documentElement.scrollHeight,
    window.innerHeight,
  );
}

// Posisi ditulis langsung ke CSS variable tiap frame tanpa render ulang React, jadi gerakannya tidak patah-patah.
// State React hanya berubah saat pose berganti atau saat scroll mulai dan berhenti.
// Selama Nusa diseret (data-dragging="true" pada track), posisinya langsung disamakan supaya tidak tertinggal dari kursor.
export function useScrollPose(trackRef: RefObject<HTMLElement | null>) {
  const [pose, setPose] = useState<ScrollPose>("idle");
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    let shownProgress = readProgress();
    let previousY = window.scrollY;
    let frameId: number | null = null;
    let idleTimeoutId: ReturnType<typeof setTimeout> | undefined;

    track.style.setProperty(PROGRESS_PROPERTY, String(shownProgress));

    function followScroll() {
      const target = readProgress();
      const shouldSnap =
        reducedMotion.matches || track?.dataset.dragging === "true";
      shownProgress = shouldSnap
        ? target
        : easeTowards(shownProgress, target, FOLLOW_SMOOTHING);
      track?.style.setProperty(PROGRESS_PROPERTY, String(shownProgress));
      frameId =
        shownProgress === target ? null : requestAnimationFrame(followScroll);
    }

    function handleScroll() {
      const currentY = window.scrollY;
      const nextPose = reducedMotion.matches
        ? null
        : getPoseForScroll(previousY, currentY);
      previousY = currentY;
      if (nextPose) setPose(nextPose);
      setIsScrolling(true);

      clearTimeout(idleTimeoutId);
      idleTimeoutId = setTimeout(() => {
        setPose("idle");
        setIsScrolling(false);
      }, IDLE_AFTER_SCROLL_MS);

      if (frameId === null) frameId = requestAnimationFrame(followScroll);
    }

    // Tinggi halaman bisa berubah tanpa scroll (konten dimuat, jendela diubah), jadi posisi Nusa ikut disesuaikan.
    function handleLayoutChange() {
      if (frameId === null) frameId = requestAnimationFrame(followScroll);
    }

    const layoutObserver = new ResizeObserver(handleLayoutChange);
    layoutObserver.observe(document.body);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleLayoutChange);
    return () => {
      layoutObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleLayoutChange);
      if (frameId !== null) cancelAnimationFrame(frameId);
      clearTimeout(idleTimeoutId);
    };
  }, [trackRef]);

  return { pose, isScrolling };
}
