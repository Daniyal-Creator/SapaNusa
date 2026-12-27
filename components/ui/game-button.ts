import styles from "./game-button.module.css";

export type GameButtonTone =
  "profile" | "add" | "accept" | "pending" | "friends";

type GameButtonOptions = {
  tone: GameButtonTone;
  /** Ukuran dan jarak dalam dari pemanggil, misalnya "size-9 md:px-3". */
  sizeClassName: string;
  /** false untuk penanda keadaan yang tidak bisa ditekan. */
  isPressable?: boolean;
  isCoin?: boolean;
  /** Memantul sekali karena keadaannya baru saja berubah. */
  hasJustChanged?: boolean;
};

/** Kelas tombol ringkas bergaya game yang bisa dipakai di <button> maupun <Link>. */
export function gameButtonClassName({
  tone,
  sizeClassName,
  isPressable = true,
  isCoin = false,
  hasJustChanged = false,
}: GameButtonOptions): string {
  return [
    styles.button,
    styles[tone],
    isPressable && styles.pressable,
    isCoin && styles.coin,
    hasJustChanged && styles.changed,
    "shrink-0 text-xs",
    sizeClassName,
  ]
    .filter(Boolean)
    .join(" ");
}
