import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraText } from "./aksara-text";

const text = UI_TEXT.aksara.board;

type SheetSize = "compact" | "large";

// Garis kertas mengikuti tinggi baris tulisan agar aksara duduk tepat di atas garis.
const SIZE_CLASSES: Record<SheetSize, { sheet: string; writing: string }> = {
  compact: {
    sheet:
      "min-h-28 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_2.65rem,var(--color-surface-strong)_2.65rem,var(--color-surface-strong)_2.75rem)] px-3 pt-3 pb-2",
    writing: "text-2xl leading-[2.75rem]",
  },
  large: {
    sheet:
      "min-h-56 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_3.4rem,var(--color-surface-strong)_3.4rem,var(--color-surface-strong)_3.5rem)] px-5 pt-5 pb-4",
    writing: "text-4xl leading-[3.5rem]",
  },
};

const DEFAULT_TONE_CLASSES = "border-border-deco bg-card";

type AksaraWritingSheetProps = {
  languageCode: LanguageCode;
  written: string;
  size: SheetSize;
  /** Keyboard sedang terbuka untuk kolom ini, jadi kursor ditampilkan. */
  isActive: boolean;
  /** Kosong saat jawaban sudah diperiksa dan kolom tidak bisa ditulisi lagi. */
  onActivate?: (writingArea: HTMLButtonElement) => void;
  toneClassName?: string;
};

/** Kolom tulis aksara: diketuk untuk membuka keyboard aksara, seperti kolom input di HP. */
export function AksaraWritingSheet({
  languageCode,
  written,
  size,
  isActive,
  onActivate,
  toneClassName = DEFAULT_TONE_CLASSES,
}: AksaraWritingSheetProps) {
  const sizeClasses = SIZE_CLASSES[size];
  const isWritable = onActivate !== undefined;
  // Di desktop keyboard selalu terlihat, jadi kursor ikut selalu tampil selama kolom bisa ditulisi.
  const caretVisibility = isActive ? "inline-block" : "hidden lg:inline-block";

  return (
    <button
      type="button"
      aria-label={isWritable ? text.tapToWrite : text.writingArea}
      aria-disabled={!isWritable}
      onClick={(event) => onActivate?.(event.currentTarget)}
      className={`block w-full scroll-mt-24 rounded-2xl border-2 text-left ${isWritable ? "cursor-text" : "cursor-default"} ${sizeClasses.sheet} ${toneClassName}`}
    >
      <span aria-live="polite" className="block">
        {written.length > 0 && (
          <AksaraText
            languageCode={languageCode}
            className={`break-all whitespace-pre-wrap ${sizeClasses.writing}`}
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
