import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.writingSheet;

// Garis kertas mengikuti tinggi baris tulisan agar aksara duduk tepat di atas garis.
const SHEET_CLASSES =
  "min-h-28 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2.65rem,var(--color-surface-strong)_2.65rem,var(--color-surface-strong)_2.75rem)] px-3 pt-3 pb-2";

type AksaraWritingSheetProps = {
  languageCode: LanguageCode;
  written: string;
  /** Keyboard sedang terbuka untuk kolom ini, jadi kursor ditampilkan. */
  isActive: boolean;
  /** Kosong saat jawaban sudah diperiksa dan kolom tidak bisa ditulisi lagi. */
  onActivate?: (writingArea: HTMLButtonElement) => void;
  toneClassName: string;
};

/** Kolom tulis aksara: diketuk untuk membuka keyboard aksara, seperti kolom input di HP. */
export function AksaraWritingSheet({
  languageCode,
  written,
  isActive,
  onActivate,
  toneClassName,
}: AksaraWritingSheetProps) {
  const isWritable = onActivate !== undefined;
  // Di desktop keyboard selalu terlihat, jadi kursor ikut selalu tampil selama kolom bisa ditulisi.
  const caretVisibility = isActive ? "inline-block" : "hidden lg:inline-block";

  return (
    <button
      type="button"
      aria-label={isWritable ? text.tapToWrite : text.writingArea}
      aria-disabled={!isWritable}
      onClick={(event) => onActivate?.(event.currentTarget)}
      className={`block w-full scroll-mt-24 rounded-2xl border-2 text-left ${isWritable ? "cursor-text" : "cursor-default"} ${SHEET_CLASSES} ${toneClassName}`}
    >
      <span aria-live="polite" className="block">
        {written.length > 0 && (
          <AksaraText
            languageCode={languageCode}
            className="text-2xl leading-[2.75rem] break-all whitespace-pre-wrap"
          >
            {written}
          </AksaraText>
        )}
        {isWritable && (
          <span
            aria-hidden="true"
            className={`ml-0.5 h-7 w-0.5 bg-primary align-middle motion-safe:animate-guide-caret ${caretVisibility}`}
          />
        )}
        {written.length === 0 && (
          <span className="ml-1 text-sm text-muted">{text.hint}</span>
        )}
      </span>
    </button>
  );
}
