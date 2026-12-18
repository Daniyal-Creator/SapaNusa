"use client";

import { type RefObject, useEffect } from "react";

// Gerakan kecil tetap dianggap klik supaya pijakan masih mudah ditekan.
const DRAG_CLICK_THRESHOLD_PX = 6;

/** Geser kanvas mendatar dengan menyeret mouse; sentuhan dan trackpad memakai gulir bawaan browser. */
export function useDragScroll(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let startX = 0;
    let startScrollLeft = 0;
    let pointerId: number | null = null;
    let isDragging = false;

    const suppressNextClick = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };

    const handlePointerDown = (event: PointerEvent) => {
      const canScroll = container.scrollWidth > container.clientWidth;
      if (event.pointerType !== "mouse" || event.button !== 0 || !canScroll) {
        return;
      }
      pointerId = event.pointerId;
      startX = event.clientX;
      startScrollLeft = container.scrollLeft;
      isDragging = false;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      const distance = event.clientX - startX;
      if (!isDragging && Math.abs(distance) < DRAG_CLICK_THRESHOLD_PX) return;
      if (!isDragging) {
        isDragging = true;
        // Tangkap pointer hanya setelah benar-benar menyeret agar klik biasa tetap sampai ke tombol.
        container.setPointerCapture(event.pointerId);
        container.dataset.dragging = "true";
      }
      container.scrollLeft = startScrollLeft - distance;
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      if (isDragging) {
        container.addEventListener("click", suppressNextClick, {
          capture: true,
          once: true,
        });
        delete container.dataset.dragging;
      }
      pointerId = null;
      isDragging = false;
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerup", handlePointerEnd);
    container.addEventListener("pointercancel", handlePointerEnd);
    return () => {
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerup", handlePointerEnd);
      container.removeEventListener("pointercancel", handlePointerEnd);
      container.removeEventListener("click", suppressNextClick, {
        capture: true,
      });
    };
  }, [containerRef]);
}
