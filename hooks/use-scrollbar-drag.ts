"use client";

import type { PointerEvent, RefObject } from "react";
import { getScrollYForThumb } from "@/lib/scroll-mascot";

type ScrollbarDragParams = {
  scrollerRef: RefObject<HTMLElement | null>;
  railRef: RefObject<HTMLElement | null>;
  thumbRef: RefObject<HTMLElement | null>;
};

/** Seret Nusa (atau klik relnya) untuk menggeser kanvas, seperti thumb scrollbar mendatar. */
export function useScrollbarDrag({
  scrollerRef,
  railRef,
  thumbRef,
}: ScrollbarDragParams) {
  function scrollToPointer(clientX: number) {
    const scroller = scrollerRef.current;
    const rail = railRef.current;
    const thumb = thumbRef.current;
    if (!scroller || !rail || !thumb) return;
    const railRect = rail.getBoundingClientRect();
    const thumbWidth = thumb.getBoundingClientRect().width;
    // Rumus thumb scrollbar sama untuk sumbu mana pun; di sini dipakai pada sumbu mendatar.
    scroller.scrollLeft = getScrollYForThumb(
      clientX - thumbWidth / 2,
      railRect.left,
      railRect.width,
      thumbWidth,
      scroller.scrollWidth - scroller.clientWidth,
    );
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // Matikan snap selama diseret agar kanvas mengikuti Nusa; snap kembali saat dilepas.
    if (scrollerRef.current) scrollerRef.current.dataset.dragging = "true";
    scrollToPointer(event.clientX);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    scrollToPointer(event.clientX);
  }

  function handlePointerEnd(event: PointerEvent<HTMLElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    if (scrollerRef.current) delete scrollerRef.current.dataset.dragging;
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
  };
}
