"use client";

import { MousePointerClick } from "lucide-react";
import type { Rect, ViewportSize } from "@/lib/dashboard-guide";
import { UI_TEXT } from "@/lib/ui-text";

const HINT_GAP_PX = 10;
const HINT_MIN_TOP_SPACE_PX = 48;
const HINT_HORIZONTAL_MARGIN_PX = 92;

type GuideSpotlightProps = {
  frame: Rect;
  viewport: ViewportSize;
  isInteractive: boolean;
  // Saat false, area gelap tidak menahan klik agar permainan yang sedang berjalan tetap bisa dimainkan.
  isBlocking?: boolean;
};

export function GuideSpotlight({
  frame,
  viewport,
  isInteractive,
  isBlocking = true,
}: GuideSpotlightProps) {
  const rightEdge = frame.left + frame.width;
  const bottomEdge = frame.top + frame.height;
  const showHintAbove = frame.top > HINT_MIN_TOP_SPACE_PX;
  const hintTop = showHintAbove
    ? frame.top - HINT_GAP_PX
    : bottomEdge + HINT_GAP_PX;
  const hintLeft = Math.min(
    Math.max(frame.left + frame.width / 2, HINT_HORIZONTAL_MARGIN_PX),
    Math.max(
      HINT_HORIZONTAL_MARGIN_PX,
      viewport.width - HINT_HORIZONTAL_MARGIN_PX,
    ),
  );
  const shieldClass = isBlocking
    ? "pointer-events-auto"
    : "pointer-events-none";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      {/* Empat panel transparan menahan klik di luar area sorotan; lubang target tetap bisa diklik saat interaktif. */}
      <div
        className={`${shieldClass} fixed top-0 right-0 left-0`}
        style={{ height: Math.max(0, frame.top) }}
      />
      <div
        className={`${shieldClass} fixed right-0 bottom-0 left-0`}
        style={{ top: Math.max(0, bottomEdge) }}
      />
      <div
        className={`${shieldClass} fixed left-0`}
        style={{
          top: Math.max(0, frame.top),
          height: Math.max(0, frame.height),
          width: Math.max(0, frame.left),
        }}
      />
      <div
        className={`${shieldClass} fixed right-0`}
        style={{
          top: Math.max(0, frame.top),
          height: Math.max(0, frame.height),
          left: Math.max(0, rightEdge),
        }}
      />
      {!isInteractive && (
        <div
          className={`${shieldClass} fixed`}
          style={{
            top: frame.top,
            left: frame.left,
            width: frame.width,
            height: frame.height,
          }}
        />
      )}

      {/* Lubang sorotan dengan bayangan luar gelap dan cincin emas berdenyut. */}
      <div
        className="pointer-events-none fixed rounded-3xl transition-[top,left,width,height] duration-350 ease-standard motion-safe:animate-guide-spotlight"
        style={{
          top: frame.top,
          left: frame.left,
          width: frame.width,
          height: frame.height,
          boxShadow:
            "0 0 0 3px var(--color-gold), 0 0 0 8px rgb(253 177 44 / 0.25), 0 0 0 9999px rgb(46 19 2 / 0.62)",
        }}
      />

      {isInteractive && (
        <div
          className="pointer-events-none fixed z-10 -translate-x-1/2"
          style={{
            top: hintTop,
            left: hintLeft,
            transform: showHintAbove
              ? "translate(-50%, -100%)"
              : "translate(-50%, 0)",
          }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-heading bg-gold px-3 py-1 font-heading text-xs font-extrabold whitespace-nowrap text-heading shadow-button motion-safe:animate-guide-bob">
            <MousePointerClick className="size-3.5 shrink-0" />
            {UI_TEXT.guide.clickHereHint}
          </span>
        </div>
      )}
    </div>
  );
}
