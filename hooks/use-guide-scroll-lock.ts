"use client";

import { useEffect } from "react";

const SCROLL_LOCK_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);
const PROGRAMMATIC_SCROLL_RELEASE_MS = 450;

let activeScrollLockCount = 0;
let releaseTimer: number | null = null;

function applyOverflowLock(isLocked: boolean) {
  const value = isLocked ? "hidden" : "";
  document.documentElement.style.overflow = value;
  document.documentElement.style.overscrollBehavior = isLocked ? "none" : "";
  document.body.style.overflow = value;
}

// Buka kunci overflow sebentar hanya untuk scroll otomatis panduan, lalu kunci kembali agar user tetap fokus di langkah aktif.
export function scrollTargetWithGuideLock(
  element: HTMLElement,
  behavior: ScrollBehavior,
): void {
  if (activeScrollLockCount === 0) {
    element.scrollIntoView({ behavior, block: "center", inline: "nearest" });
    return;
  }

  if (releaseTimer !== null) {
    window.clearTimeout(releaseTimer);
    releaseTimer = null;
  }

  applyOverflowLock(false);
  element.scrollIntoView({ behavior, block: "center", inline: "nearest" });

  if (behavior === "instant") {
    applyOverflowLock(true);
    return;
  }

  releaseTimer = window.setTimeout(() => {
    if (activeScrollLockCount > 0) {
      applyOverflowLock(true);
    }
    releaseTimer = null;
  }, PROGRAMMATIC_SCROLL_RELEASE_MS);
}

export function useGuideScrollLock(isLocked: boolean): void {
  useEffect(() => {
    if (!isLocked) return;

    activeScrollLockCount += 1;
    applyOverflowLock(true);

    function blockScrollEvent(event: Event) {
      event.preventDefault();
    }

    function blockScrollKeys(event: KeyboardEvent) {
      if (SCROLL_LOCK_KEYS.has(event.key)) {
        event.preventDefault();
        return;
      }
      if (event.key === " " && !isInteractiveControl(event.target)) {
        event.preventDefault();
      }
    }

    window.addEventListener("wheel", blockScrollEvent, { passive: false });
    window.addEventListener("touchmove", blockScrollEvent, { passive: false });
    window.addEventListener("keydown", blockScrollKeys);

    return () => {
      activeScrollLockCount = Math.max(0, activeScrollLockCount - 1);
      if (activeScrollLockCount === 0) {
        if (releaseTimer !== null) {
          window.clearTimeout(releaseTimer);
          releaseTimer = null;
        }
        applyOverflowLock(false);
      }
      window.removeEventListener("wheel", blockScrollEvent);
      window.removeEventListener("touchmove", blockScrollEvent);
      window.removeEventListener("keydown", blockScrollKeys);
    };
  }, [isLocked]);
}

function isInteractiveControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("button, a, input, textarea, select"));
}
