import { useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

// Sama dengan breakpoint lg Tailwind: mulai lebar ini keyboard aksara selalu tampil.
export const ALWAYS_VISIBLE_KEYBOARD_QUERY = "(min-width: 64rem)";

/** Buka-tutup keyboard aksara di HP dan tablet, seperti keyboard HP yang muncul saat kolom tulis diketuk. */
export function useAksaraKeyboardToggle() {
  const [isOpen, setIsOpen] = useState(false);

  function open(writingArea: HTMLElement) {
    setIsOpen(true);
    if (window.matchMedia(ALWAYS_VISIBLE_KEYBOARD_QUERY).matches) return;
    // Keyboard menutupi bagian bawah layar, jadi kolom tulis digeser ke atas agar tetap terlihat.
    writingArea.scrollIntoView({
      block: "start",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }

  function close() {
    setIsOpen(false);
  }

  return { isOpen, open, close };
}

export type AksaraKeyboardToggle = ReturnType<typeof useAksaraKeyboardToggle>;
