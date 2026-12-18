"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import {
  getNextRunFrame,
  getRunnerFacing,
  REST_BEFORE_HAPPY_MS,
  RUN_FRAME_DURATION_MS,
  type RunnerFacing,
  type RunnerPhase,
  SCROLL_SETTLE_MS,
} from "@/lib/journey-runner";
import { prefersReducedMotion } from "@/lib/reduced-motion";

type JourneyRunnerState = {
  phase: RunnerPhase;
  facing: RunnerFacing;
  frameIndex: number;
};

/** Atur gerak Nusa di scrollbar kanvas mengikuti geseran kanvas Jalur Belajar. */
export function useJourneyRunner(
  scrollerRef: RefObject<HTMLElement | null>,
): JourneyRunnerState {
  const [phase, setPhase] = useState<RunnerPhase>("happy");
  const [facing, setFacing] = useState<RunnerFacing>("right");
  const [frameIndex, setFrameIndex] = useState(0);
  const lastScrollLeftRef = useRef(0);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    lastScrollLeftRef.current = scroller.scrollLeft;
    let settleTimer = 0;
    let happyTimer = 0;

    const handleScroll = () => {
      const delta = scroller.scrollLeft - lastScrollLeftRef.current;
      lastScrollLeftRef.current = scroller.scrollLeft;
      setFacing((previous) => getRunnerFacing(delta, previous));
      setPhase("running");

      window.clearTimeout(settleTimer);
      window.clearTimeout(happyTimer);
      settleTimer = window.setTimeout(() => {
        setPhase("resting");
        happyTimer = window.setTimeout(
          () => setPhase("happy"),
          REST_BEFORE_HAPPY_MS,
        );
      }, SCROLL_SETTLE_MS);
    };

    scroller.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", handleScroll);
      window.clearTimeout(settleTimer);
      window.clearTimeout(happyTimer);
    };
  }, [scrollerRef]);

  // Gambar lari diganti satu per satu hanya selama Nusa berlari.
  useEffect(() => {
    if (phase !== "running" || prefersReducedMotion()) return;
    const timer = window.setInterval(
      () => setFrameIndex(getNextRunFrame),
      RUN_FRAME_DURATION_MS,
    );
    return () => window.clearInterval(timer);
  }, [phase]);

  return { phase, facing, frameIndex };
}
