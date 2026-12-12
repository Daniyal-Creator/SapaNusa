"use client";

import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useEffect,
  useRef,
} from "react";
import { getScrollYForThumb } from "@/lib/scroll-mascot";

const HIDE_NATIVE_SCROLLBAR_CLASS = "hide-native-scrollbar";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const PRIMARY_BUTTON = 0;

function getMaxScroll() {
  return document.documentElement.scrollHeight - window.innerHeight;
}

// Menjadikan thumb (Nusa) dan rel di sampingnya pengganti scrollbar bawaan browser:
// thumb bisa diseret, dan klik di rel melompat ke posisi itu. Scroll lewat roda mouse, touchpad, dan keyboard tetap normal.
// Scrollbar bawaan hanya disembunyikan di layar lebar dengan mouse (aturannya ada di globals.css).
export function useScrollThumbDrag(
  thumbRef: RefObject<HTMLElement | null>,
  railRef: RefObject<HTMLElement | null>,
) {
  const grabOffsetRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(HIDE_NATIVE_SCROLLBAR_CLASS);
    return () => root.classList.remove(HIDE_NATIVE_SCROLLBAR_CLASS);
  }, []);

  function scrollThumbTo(thumbTop: number, behavior: ScrollBehavior) {
    const thumb = thumbRef.current;
    const rail = railRef.current;
    if (!thumb || !rail) return;

    const railBox = rail.getBoundingClientRect();
    const top = getScrollYForThumb(
      thumbTop,
      railBox.top,
      railBox.height,
      thumb.getBoundingClientRect().height,
      getMaxScroll(),
    );
    window.scrollTo({ top, behavior });
  }

  function handleThumbPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== PRIMARY_BUTTON) return;
    event.preventDefault();
    const thumb = event.currentTarget;
    thumb.setPointerCapture(event.pointerId);
    thumb.dataset.dragging = "true";
    grabOffsetRef.current = event.clientY - thumb.getBoundingClientRect().top;
  }

  function handleThumbPointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (grabOffsetRef.current === null) return;
    scrollThumbTo(event.clientY - grabOffsetRef.current, "instant");
  }

  // Dipanggil saat tombol dilepas atau browser membatalkan seretan.
  function handleThumbDragEnd(event: ReactPointerEvent<HTMLElement>) {
    grabOffsetRef.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function handleRailPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== PRIMARY_BUTTON) return;
    event.preventDefault();
    const thumbHeight = thumbRef.current?.getBoundingClientRect().height ?? 0;
    const prefersReducedMotion =
      window.matchMedia(REDUCED_MOTION_QUERY).matches;
    // Titik yang diklik menjadi tengah badan Nusa.
    scrollThumbTo(
      event.clientY - thumbHeight / 2,
      prefersReducedMotion ? "instant" : "smooth",
    );
  }

  return {
    thumbHandlers: {
      onPointerDown: handleThumbPointerDown,
      onPointerMove: handleThumbPointerMove,
      onLostPointerCapture: handleThumbDragEnd,
    },
    railHandlers: { onPointerDown: handleRailPointerDown },
  };
}
