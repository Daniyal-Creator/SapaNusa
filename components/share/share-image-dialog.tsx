"use client";

import { Download, Link2, Share2, ZoomIn } from "lucide-react";
import { useCallback, useRef, useState, type ReactNode, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import {
  useCanShareImageFiles,
  useNativeImageShare,
  type NativeShareMessage,
} from "@/hooks/use-native-image-share";
import { useShareImageDownload } from "@/hooks/use-share-image-download";
import { ShareImageViewer } from "./share-image-viewer";
import {
  DEFAULT_SHARE_CARD_FORMAT,
  getPreviewScale,
  SHARE_CARD_FORMATS,
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement;

// Lebar pratinjau dipilih agar dialog tetap muat di layar 360 px tanpa menggulir terlalu jauh.
const PREVIEW_WIDTHS: Record<ShareCardFormat, number> = {
  landscape: 300,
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
  /** Bila diisi, tombol Bagikan mengirim gambar bersama link ini lewat lembar bagikan perangkat. */
  nativeShare?: NativeShareMessage;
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
  nativeShare,
}: ShareContentProps) {
  const [format, setFormat] = useState<ShareCardFormat>(
    DEFAULT_SHARE_CARD_FORMAT,
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const getCardElement = useCallback(() => cardRef.current, []);
  const { status, download } = useShareImageDownload();
  const { message, copy } = useClipboardCopy(text.copyFailed);
  const canShareFiles = useCanShareImageFiles();
  const showsNativeShare = nativeShare !== undefined && canShareFiles;
  const nativeShareState = useNativeImageShare({
    getCardElement,
    cardKey: format,
    size: SHARE_CARD_SIZES[format],
    fileName: getFileName(format),
    message: nativeShare ?? { text: "", url: "" },
    isEnabled: showsNativeShare,
  });
  const isSaving = status === "saving";
  const isPreparingShare = nativeShareState.status === "preparing";
  const [isViewerOpen, setIsViewerOpen] = useState(false);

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

      <SharePreview format={format} onOpen={() => setIsViewerOpen(true)}>
        {renderCard(format, cardRef)}
      </SharePreview>
      <ShareImageViewer
        open={isViewerOpen}
        onClose={() => setIsViewerOpen(false)}
        format={format}
      >
        {/* Salinan tanpa ref: kartu yang diunduh tetap kartu di pratinjau. */}
        {isViewerOpen && renderCard(format, null)}
      </ShareImageViewer>

      <div className="flex flex-col gap-2">
        {showsNativeShare && (
          <>
            <Button
              onClick={nativeShareState.share}
              disabled={isPreparingShare}
            >
              <Share2 className="size-5" />
              {isPreparingShare ? text.downloading : text.shareWithLink}
            </Button>
            {nativeShareState.status === "ready-to-retry" && (
              <p role="status" className="text-sm font-bold text-primary">
                {text.shareRetry}
              </p>
            )}
            {nativeShareState.status === "failed" && (
              <p role="alert" className="text-sm font-bold text-danger">
                {text.shareFailed}
              </p>
            )}
          </>
        )}
        <Button
          variant={showsNativeShare ? "secondary" : "primary"}
          onClick={downloadCard}
          disabled={isSaving}
        >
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
  /** Membuka penampil layar penuh. */
  onOpen: () => void;
  children: ReactNode;
};

/** Pratinjau kecil yang bisa diklik untuk dilihat lebih besar; lencana kaca pembesar menandainya. */
function SharePreview({ format, onOpen, children }: SharePreviewProps) {
  const previewWidth = PREVIEW_WIDTHS[format];
  const scale = getPreviewScale(format, previewWidth);
  const { height } = SHARE_CARD_SIZES[format];

  return (
    <figure className="mx-auto flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onOpen}
        aria-label={text.previewZoomLabel}
        className="group relative cursor-zoom-in overflow-hidden rounded-2xl border-[3px] border-border-deco shadow-card transition-transform hover:scale-[1.02] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
        style={{ width: previewWidth, height: height * scale }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none origin-top-left text-left"
          style={{ scale }}
        >
          {children}
        </div>
        <span
          aria-hidden="true"
          className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full border-2 border-gold bg-ribbon text-page shadow-button transition-transform group-hover:scale-110"
        >
          <ZoomIn className="size-5" />
        </span>
      </button>
      <figcaption className="text-xs font-bold text-muted">
        {text.previewZoomHint}
      </figcaption>
    </figure>
  );
}
