"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/button";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

// Jendela pratinjau tidak memenuhi layar: paling lebar 1000 px dan paling tinggi 80% layar, tetap menyisakan tepi.
const PANEL_MAX_WIDTH = 1000;
const SCREEN_MARGIN = 16;
const PANEL_MAX_HEIGHT_RATIO = 0.8;
const PANEL_PADDING = 16;
// Tinggi baris judul dan tombol tutup di atas gambar, termasuk jaraknya.
const PANEL_HEADER_HEIGHT = 60;

type ViewportSize = { width: number; height: number };

function useViewportSize(isActive: boolean): ViewportSize | null {
  const [size, setSize] = useState<ViewportSize | null>(null);

  useEffect(() => {
    if (!isActive) return;
    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isActive]);

  return isActive ? size : null;
}

/** Skala terbesar agar kartu muat di jendela pratinjau, tanpa melebihi ukuran aslinya. */
function getViewerScale(
  viewport: ViewportSize,
  card: { width: number; height: number },
): number {
  const panelWidth = Math.min(
    viewport.width - SCREEN_MARGIN * 2,
    PANEL_MAX_WIDTH,
  );
  const maxWidth = panelWidth - PANEL_PADDING * 2;
  const maxHeight =
    viewport.height * PANEL_MAX_HEIGHT_RATIO -
    PANEL_HEADER_HEIGHT -
    PANEL_PADDING * 2;
  return Math.min(maxWidth / card.width, maxHeight / card.height, 1);
}

type ShareImageViewerProps = {
  open: boolean;
  onClose: () => void;
  format: ShareCardFormat;
  /** Kartu berukuran asli; jendela pratinjau memperkecilnya agar muat. */
  children: ReactNode;
};

/** Jendela pratinjau di tengah layar untuk melihat kartu bagikan lebih jelas sebelum dibagikan. */
export function ShareImageViewer({
  open,
  onClose,
  format,
  children,
}: ShareImageViewerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewport = useViewportSize(open);
  const card = SHARE_CARD_SIZES[format];
  const scale = viewport ? getViewerScale(viewport, card) : 0;
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={text.viewerTitle}
      // Dialog induk juga menerima close lewat React; hanya close milik pratinjau yang menutupnya.
      onClose={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      // Klik pada backdrop sampai ke elemen dialog itu sendiri, bukan ke isinya.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="dialog-modal m-auto max-w-none rounded-3xl bg-card text-heading shadow-popup"
    >
      <div className="flex flex-col gap-3" style={{ padding: PANEL_PADDING }}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl">{text.viewerTitle}</h2>
          <IconButton label={UI_TEXT.close} onClick={close}>
            <X />
          </IconButton>
        </div>
        {open && scale > 0 && (
          <div
            className="overflow-hidden rounded-2xl shadow-card ring-[3px] ring-border-deco"
            style={{ width: card.width * scale, height: card.height * scale }}
          >
            <div
              className="pointer-events-none origin-top-left text-left"
              style={{ scale }}
            >
              {children}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
