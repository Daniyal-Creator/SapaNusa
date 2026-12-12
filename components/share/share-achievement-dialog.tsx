"use client";

import { Download, Link2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import { useShareImageDownload } from "@/hooks/use-share-image-download";
import type { Achievement } from "@/lib/achievement/achievements";
import {
  ACHIEVEMENT_SHARE_URL,
  getPreviewScale,
  getShareImageFileName,
  SHARE_CARD_FORMATS,
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AchievementShareCard } from "./achievement-share-card";

const text = UI_TEXT.achievement;

// Lebar pratinjau dipilih agar dialog tetap muat di layar 360 px tanpa menggulir terlalu jauh.
const PREVIEW_WIDTHS: Record<ShareCardFormat, number> = {
  story: 200,
  square: 260,
};

type ShareContentProps = {
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
};

type ShareAchievementDialogProps = ShareContentProps & {
  open: boolean;
  onClose: () => void;
};

// Isi dialog baru dirender saat dibuka, agar halaman dengan banyak tombol bagikan tidak ikut memuat semua kartu dan gambar Nusa.
export function ShareAchievementDialog({
  open,
  onClose,
  ...contentProps
}: ShareAchievementDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={text.dialogTitle}>
      {open && <ShareContent {...contentProps} />}
    </Dialog>
  );
}

function ShareContent({
  achievement,
  learnerName,
  languageCode,
}: ShareContentProps) {
  const [format, setFormat] = useState<ShareCardFormat>("story");
  const cardRef = useRef<HTMLDivElement>(null);
  const { status, download } = useShareImageDownload();
  const { message, copy } = useClipboardCopy(text.copyFailed);
  const isSaving = status === "saving";

  function downloadCard() {
    download(
      cardRef.current,
      getShareImageFileName(achievement, languageCode, format),
      SHARE_CARD_SIZES[format],
    );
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

      <SharePreview format={format}>
        <AchievementShareCard
          ref={cardRef}
          achievement={achievement}
          learnerName={learnerName}
          languageCode={languageCode}
          format={format}
        />
      </SharePreview>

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
          disabled={ACHIEVEMENT_SHARE_URL === null}
          onClick={() =>
            ACHIEVEMENT_SHARE_URL &&
            copy(ACHIEVEMENT_SHARE_URL, text.linkCopied)
          }
        >
          <Link2 className="size-5" />
          {text.copyLink}
        </Button>
        {ACHIEVEMENT_SHARE_URL === null && (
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
