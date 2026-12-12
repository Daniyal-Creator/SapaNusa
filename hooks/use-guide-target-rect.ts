"use client";

import { useEffect, useState } from "react";
import { scrollTargetWithGuideLock } from "@/hooks/use-guide-scroll-lock";
import {
  GUIDE_TARGET_ATTRIBUTE,
  type GuideTargetId,
  type Rect,
  type ViewportSize,
} from "@/lib/dashboard-guide";
import { prefersReducedMotion } from "@/lib/reduced-motion";

const TARGET_RETRY_DELAY_MS = 120;
const MAX_TARGET_RETRIES = 20;
const SCROLL_SAFE_MARGIN_PX = 96;
const POST_SCROLL_MEASURE_DELAY_MS = 480;
const DEFAULT_VIEWPORT_WIDTH_PX = 1280;
const DEFAULT_VIEWPORT_HEIGHT_PX = 800;

export type TargetSnapshot = {
  targetId: GuideTargetId;
  rect: Rect | null;
  viewport: ViewportSize;
};

export function useGuideTargetRect(
  targetId: GuideTargetId | null,
  pathname: string,
): {
  targetRect: Rect | null;
  viewport: ViewportSize;
} {
  const [snapshot, setSnapshot] = useState<TargetSnapshot | null>(null);

  useEffect(() => {
    if (targetId === null) return;

    let retryCount = 0;
    let hasScrolledIntoView = false;
    let retryTimer: number | null = null;
    let postScrollTimer: number | null = null;
    let frameId: number | null = null;

    const measure = () => {
      const viewport = readViewportSize();
      const element = findVisibleTargetElement(targetId);

      if (!element) {
        setSnapshot({ targetId, rect: null, viewport });
        if (retryCount < MAX_TARGET_RETRIES) {
          retryCount += 1;
          retryTimer = window.setTimeout(measure, TARGET_RETRY_DELAY_MS);
        }
        return;
      }

      const domRect = element.getBoundingClientRect();
      if (!hasScrolledIntoView && isOutsideComfortZone(domRect, viewport)) {
        hasScrolledIntoView = true;
        const behavior: ScrollBehavior = prefersReducedMotion()
          ? "instant"
          : "smooth";
        scrollTargetWithGuideLock(element, behavior);
        postScrollTimer = window.setTimeout(
          scheduleMeasure,
          POST_SCROLL_MEASURE_DELAY_MS,
        );
      }

      setSnapshot({
        targetId,
        rect: {
          top: domRect.top,
          left: domRect.left,
          width: domRect.width,
          height: domRect.height,
        },
        viewport,
      });
    };

    const scheduleMeasure = () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();

    const mutationObserver = new MutationObserver(scheduleMeasure);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "style", "aria-current"],
    });

    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("scroll", scheduleMeasure, {
      passive: true,
      capture: true,
    });

    return () => {
      mutationObserver.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      if (postScrollTimer !== null) window.clearTimeout(postScrollTimer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [targetId, pathname]);

  if (targetId === null || snapshot?.targetId !== targetId) {
    return { targetRect: null, viewport: readViewportSize() };
  }

  return { targetRect: snapshot.rect, viewport: snapshot.viewport };
}

function findVisibleTargetElement(targetId: GuideTargetId): HTMLElement | null {
  const selector = `[${GUIDE_TARGET_ATTRIBUTE}="${targetId}"]`;
  const candidates = document.querySelectorAll<HTMLElement>(selector);

  for (const element of candidates) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return element;
    }
  }
  return null;
}

function isOutsideComfortZone(rect: DOMRect, viewport: ViewportSize): boolean {
  return (
    rect.top < SCROLL_SAFE_MARGIN_PX ||
    rect.bottom > viewport.height - SCROLL_SAFE_MARGIN_PX
  );
}

function readViewportSize(): ViewportSize {
  if (typeof window === "undefined") {
    return {
      width: DEFAULT_VIEWPORT_WIDTH_PX,
      height: DEFAULT_VIEWPORT_HEIGHT_PX,
    };
  }
  return { width: window.innerWidth, height: window.innerHeight };
}
