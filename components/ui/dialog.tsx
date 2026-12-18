"use client";

import { X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { IconButton } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

type DialogVariant = "modal" | "wide" | "map" | "sheet";

const VARIANT_CLASSES: Record<DialogVariant, string> = {
  modal: "dialog-modal m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl",
  wide: "dialog-modal m-auto w-[calc(100%-2rem)] max-w-2xl rounded-3xl",
  // Peta Indonesia memanjang ke samping, jadi dialog peta dibuat lebar agar tidak perlu digulir.
  map: "dialog-modal m-auto w-[calc(100%-2rem)] max-w-6xl rounded-3xl",
  sheet:
    "mx-auto mt-auto mb-0 w-full max-w-none rounded-t-3xl backdrop:bg-heading/50 open:animate-sheet-up md:max-w-xl",
};

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: DialogVariant;
  children: ReactNode;
};

export function Dialog({
  open,
  onClose,
  title,
  variant = "modal",
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Next menyimpan halaman sebelumnya (tersembunyi) saat berpindah rute. Dialog yang masih terbuka di sana
  // membuat halaman baru tidak bisa diklik, jadi dialog ditutup lewat cleanup efek.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  // Klik pada backdrop sampai ke elemen dialog itu sendiri, bukan ke panel di dalamnya.
  function closeOnBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  // React meneruskan close dari dialog bersarang ke dialog induk, jadi hanya close milik dialog ini yang menutupnya.
  function closeOwnDialog(event: SyntheticEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={closeOwnDialog}
      onClick={closeOnBackdropClick}
      className={`dialog-scrollbar bg-card text-heading shadow-popup ${VARIANT_CLASSES[variant]}`}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl">
            {title}
          </h2>
          <IconButton
            label={UI_TEXT.close}
            onClick={() => dialogRef.current?.close()}
          >
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
