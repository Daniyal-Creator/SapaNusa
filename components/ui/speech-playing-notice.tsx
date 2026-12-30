"use client";

import { Volume2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  getPlayingText,
  getServerPlayingText,
  subscribeSpeechNotice,
} from "@/lib/speech-notice";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.speechNotice;
const BAR_DELAYS = ["0s", "0.2s", "0.4s", "0.1s"];

/** Pita kecil di atas layar selama suara Nusa diputar, supaya pemain tahu audionya sedang jalan. */
export function SpeechPlayingNotice() {
  const playingText = useSyncExternalStore(
    subscribeSpeechNotice,
    getPlayingText,
    getServerPlayingText,
  );

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4"
    >
      {playingText && (
        <p className="flex max-w-sm items-center gap-3 rounded-full border-2 border-border-deco bg-card py-1.5 pr-4 pl-1.5 shadow-popup motion-safe:animate-speech-pop">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-page"
          >
            <Volume2 className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-sm font-extrabold text-heading">
              {text.playing}
            </span>
            <span className="truncate text-xs font-semibold text-muted">
              {text.quote(playingText)}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex h-5 shrink-0 items-end gap-0.5"
          >
            {BAR_DELAYS.map((delay) => (
              <span
                key={delay}
                style={{ animationDelay: delay }}
                className="h-full w-1 origin-bottom rounded-full bg-accent-brown motion-safe:animate-bar"
              />
            ))}
          </span>
        </p>
      )}
    </div>
  );
}
