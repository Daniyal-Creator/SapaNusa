"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { UI_TEXT } from "@/lib/ui-text";

const LOADING_DOT_DELAYS = ["0s", "0.15s", "0.3s"];

type SwitchLoadingProps = {
  /** Ikon mode atau lambang bahasa tujuan, ditampilkan bergoyang di dalam medali. */
  medal: ReactNode;
  message: string;
};

/** Penanda loading yang jelas terlihat selama materi mode atau bahasa baru masih dimuat. */
export function SwitchLoading({ medal, message }: SwitchLoadingProps) {
  // Dipasang di body karena pemicunya bisa berada di dalam elemen ber-backdrop-filter yang mengurung posisi fixed.
  return createPortal(
    <div role="status" aria-live="polite">
      <span
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-50 h-1.5 overflow-hidden bg-gold-light/60"
      >
        <span className="block h-full w-1/3 animate-mode-loading-sweep rounded-full bg-linear-to-r from-gold via-cta to-gold" />
      </span>
      <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 lg:top-44">
        <div className="relative flex animate-mode-loading-in items-center gap-3 overflow-hidden rounded-3xl border-2 border-gold bg-ribbon py-2.5 pr-6 pl-3 text-page shadow-popup">
          <span
            aria-hidden="true"
            className="grid size-12 shrink-0 animate-mode-loading-bob place-items-center rounded-full border-3 border-bronze bg-gold-light text-ribbon"
          >
            {medal}
          </span>
          <p className="flex flex-col">
            <b className="font-heading text-lg leading-tight text-gold lg:text-xl">
              {UI_TEXT.learn.switchLoading.title}
            </b>
            <span className="flex items-center gap-2 text-sm font-bold lg:text-base">
              {message}
              <span aria-hidden="true" className="flex gap-1">
                {LOADING_DOT_DELAYS.map((delay) => (
                  <span
                    key={delay}
                    style={{ animationDelay: delay }}
                    className="size-1.5 animate-mode-loading-dot rounded-full bg-gold"
                  />
                ))}
              </span>
            </span>
          </p>
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 overflow-hidden"
          >
            <span className="block h-full w-1/3 animate-mode-loading-sweep bg-gold" />
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
