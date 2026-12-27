"use client";

import type { ComponentProps, ReactNode } from "react";
import { LESSON_COLUMN_CLASSES } from "@/components/lesson/lesson-stage";
import { AksaraKeyboard } from "./aksara-keyboard";

// Di HP dan tablet menempel fixed di bawah seperti keyboard HP; di desktop ikut alur halaman (sticky di bawah) agar tidak pernah menutupi kolom tulis jawaban.
const PLACEMENT_CLASSES =
  "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-50 lg:sticky lg:bottom-0 lg:z-30 lg:mt-auto lg:w-full";

type AksaraKeyboardPopupProps = Omit<
  ComponentProps<typeof AksaraKeyboard>,
  "onDone"
> & {
  isOpen: boolean;
  onClose: () => void;
  /** Bilah di atas keyboard di HP (misalnya tombol Periksa) dan di bawahnya di desktop. Tetap terlihat saat keyboard tertutup. */
  accessory?: ReactNode;
};

/** Keyboard aksara yang di HP dan tablet baru muncul saat kolom tulis diketuk; di desktop selalu terlihat. */
export function AksaraKeyboardPopup({
  isOpen,
  onClose,
  accessory,
  ...keyboardProps
}: AksaraKeyboardPopupProps) {
  return (
    <>
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-40 lg:hidden"
        />
      )}
      <div className={PLACEMENT_CLASSES}>
        <div className={`flex flex-col ${LESSON_COLUMN_CLASSES}`}>
          <div
            className={
              isOpen ? "max-lg:motion-safe:animate-sheet-up" : "max-lg:hidden"
            }
          >
            <AksaraKeyboard onDone={onClose} {...keyboardProps} />
          </div>
          {accessory && <div className="max-lg:order-first">{accessory}</div>}
        </div>
      </div>
    </>
  );
}
