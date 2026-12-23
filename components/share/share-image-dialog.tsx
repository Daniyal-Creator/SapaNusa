"use client";

import { Download, Link2 } from "lucide-react";
import { useRef, useState, type ReactNode, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import { useShareImageDownload } from "@/hooks/use-share-image-download";
import {
  getPreviewScale,
  SHARE_CARD_FORMATS,
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

// Lebar pratinjau dipilih agar dialog tetap muat di layar 360 px tanpa menggulir terlalu jauh.
const PREVIEW_WIDTHS: Record<ShareCardFormat, number> = {
  story: 200,
  square: 260,
};

export type ShareCardRenderer = (
  format: ShareCardFormat,
  ref: Ref<HTMLDivElement>,
) => ReactNode;

type ShareContentProps = {
  renderCard: ShareCardRenderer;
  getFileName: (format: ShareCardFormat) => string;
  /** Alamat yang disalin tombol Salin link; null selama alamatnya belum ditentukan tim backend. */
  shareUrl: string | null;
};

type ShareImageDialogProps = ShareContentProps & {
  open: boolean;
  onClose: () => void;
  title: string;
};

// Dialog bagikan bersama untuk semua kartu gambar (pencapaian, hasil Adu Kosakata): pilih ukuran, pratinjau, unduh PNG.
// Isinya baru dirender saat dibuka, agar halaman dengan banyak tombol bagikan tidak ikut memuat semua kartu dan gambar Nusa.
export function ShareImageDialog({
  open,
  onClose,
  title,
  ...contentProps
}: ShareImageDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      {open && <ShareContent {...contentProps} />}
    </Dialog>
  );
}

function ShareContent({
  renderCard,
  getFileName,
  shareUrl,
}: ShareContentProps) {
  const [format, setFormat] = useState<ShareCardFormat>("story");
  const cardRef = useRef<HTMLDivElement>(null);
  const { status, download } = useShareImageDownload();
  const { message, copy } = useClipboardCopy(text.copyFailed);
  const isSaving = status === "saving";

  function downloadCard() {
    download(cardRef.current, getFileName(format), SHARE_CARD_SIZES[format]);
  }

  return (
    <>
      <div
        role="group"
        aria-label={text.formatLabel}
        className="flex flex-wrap gap-2"
      >
        {SHARE_CARD_FORMATS.map((option) => (
          <Chip
            key={option}
            selected={format === option}
            onClick={() => setFormat(option)}
          >
            {text.formats[option]}
          </Chip>
        ))}
      </div>

      <SharePreview format={format}>{renderCard(format, cardRef)}</SharePreview>

      <div className="flex flex-col gap-2">
        <Button onClick={downloadCard} disabled={isSaving}>
          <Download className="size-5" />
          {isSaving ? text.downloading : text.download}
        </Button>
        {status === "failed" && (
          <p role="alert" className="text-sm font-bold text-danger">
            {text.downloadFailed}
          </p>
        )}
        <Button
          variant="secondary"
          disabled={shareUrl === null}
          onClick={() => shareUrl && copy(shareUrl, text.linkCopied)}
        >
          <Link2 className="size-5" />
          {text.copyLink}
        </Button>
        {shareUrl === null && (
          <p className="text-xs text-muted">{text.linkPending}</p>
        )}
      </div>
      <Toast message={message} />
    </>
  );
}

type SharePreviewProps = {
  format: ShareCardFormat;
  children: ReactNode;
};

function SharePreview({ format, children }: SharePreviewProps) {
  const previewWidth = PREVIEW_WIDTHS[format];
  const scale = getPreviewScale(format, previewWidth);
  const { height } = SHARE_CARD_SIZES[format];

  return (
    <figure
      aria-label={text.previewLabel}
      className="mx-auto overflow-hidden rounded-2xl border-[3px] border-border-deco shadow-card"
      style={{ width: previewWidth, height: height * scale }}
    >
      <div className="origin-top-left" style={{ scale }}>
        {children}
      </div>
    </figure>
  );
}
