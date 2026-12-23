"use client";

import type { ComponentProps, ReactNode } from "react";
import { createPortal } from "react-dom";
import { LESSON_COLUMN_CLASSES } from "@/components/lesson/lesson-stage";
import { ALWAYS_VISIBLE_KEYBOARD_QUERY } from "@/hooks/use-aksara-keyboard-toggle";
import { useMediaQuery } from "@/hooks/use-media-query";
import { AksaraKeyboard } from "./aksara-keyboard";

type PopupPlacement = "docked" | "inline";

// Di HP dan tablet "docked" menempel fixed di bawah seperti keyboard HP; di desktop ikut alur halaman (sticky di bawah) agar tidak pernah menutupi kolom tulis jawaban.
const PLACEMENT_CLASSES: Record<PopupPlacement, string> = {
  docked:
    "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 lg:sticky lg:bottom-0 lg:z-30 lg:mt-auto lg:w-full",
  inline: "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50",
};

type AksaraKeyboardPopupProps = Omit<
  ComponentProps<typeof AksaraKeyboard>,
  "layout" | "onDone"
> & {
  placement: PopupPlacement;
  isOpen: boolean;
  onClose: () => void;
  /**
   * Di HP, pindahkan keyboard ke <body> agar tidak tertutup navigasi bawah oleh stacking context induknya.
   * Jangan dipakai di dalam modal: <dialog> ada di top layer, jadi keyboard di <body> justru tertutup.
   */
  portalsOnSmallScreens?: boolean;
  /** Bilah di atas keyboard di HP (misalnya tombol Periksa) dan di bawahnya di desktop. Tetap terlihat saat keyboard tertutup. */
  accessory?: ReactNode;
};

/** Keyboard aksara yang di HP dan tablet baru muncul saat kolom tulis diketuk; di desktop selalu terlihat. */
export function AksaraKeyboardPopup({
  placement,
  isOpen,
  onClose,
  accessory,
  portalsOnSmallScreens = false,
  ...keyboardProps
}: AksaraKeyboardPopupProps) {
  const isWideScreen = useMediaQuery(ALWAYS_VISIBLE_KEYBOARD_QUERY, true);
  const popup = (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 lg:hidden"
        />
      )}
      <div className={PLACEMENT_CLASSES[placement]}>
        <div
          className={`flex flex-col ${placement === "docked" ? LESSON_COLUMN_CLASSES : ""}`}
        >
          <div
            className={
              isOpen ? "max-lg:motion-safe:animate-sheet-up" : "max-lg:hidden"
            }
          >
            <AksaraKeyboard
              layout={placement === "docked" ? "docked" : "embedded"}
              onDone={onClose}
              {...keyboardProps}
            />
          </div>
          {accessory && <div className="max-lg:order-first">{accessory}</div>}
        </div>
      </div>
    </>
  );

  return portalsOnSmallScreens && !isWideScreen
    ? createPortal(popup, document.body)
    : popup;
}
