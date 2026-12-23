import type { ReactNode } from "react";

export type OptionState =
  "idle" | "selected" | "correct" | "wrong" | "revealed";

export const OPTION_STATE_CLASSES: Record<OptionState, string> = {
  idle: "border-border-deco bg-surface text-heading shadow-card",
  selected: "border-primary bg-highlight text-heading shadow-card",
  correct: "border-success bg-success text-page shadow-button",
  wrong: "border-danger bg-danger text-page shadow-button",
  revealed: "border-success bg-success-tint text-heading shadow-card",
};

export const INTERACTIVE_OPTION_CLASSES =
  "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none";

const MARKED_CLASSES = "flex items-center gap-2.5 text-left lg:gap-4";

type AnswerOptionProps = {
  text: string;
  lang?: string;
  state: OptionState;
  isInteractive: boolean;
  onSelect: () => void;
  /** Penanda di depan teks, misalnya huruf pilihan. Teks menjadi rata kiri bila ada. */
  marker?: ReactNode;
  className?: string;
};

// aria-disabled, bukan disabled: fokus keyboard tetap di tombol saat Ronde berganti.
export function AnswerOption({
  text,
  lang,
  state,
  isInteractive,
  onSelect,
  marker,
  className = "",
}: AnswerOptionProps) {
  return (
    <button
      type="button"
      lang={lang}
      aria-disabled={!isInteractive}
      aria-pressed={state === "selected" ? true : undefined}
      onClick={onSelect}
      className={`${marker ? MARKED_CLASSES : ""} min-h-16 rounded-2xl border-2 px-3 text-xl font-extrabold wrap-break-word transition duration-100 ease-out ${OPTION_STATE_CLASSES[state]} ${isInteractive ? INTERACTIVE_OPTION_CLASSES : "cursor-default"} ${className}`}
    >
      {marker}
      {marker ? <span className="min-w-0">{text}</span> : text}
    </button>
  );
}
