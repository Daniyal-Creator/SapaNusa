import { UI_TEXT } from "@/lib/ui-text";

type OpenExplanationButtonProps = {
  onOpen: () => void;
};

/** Tautan ke Penjelasan: di atas soal pada HP, di kanan atas balon soal pada desktop. */
export function OpenExplanationButton({ onOpen }: OpenExplanationButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex min-h-11 cursor-pointer items-center self-center text-sm font-bold text-primary underline max-lg:-my-3 lg:absolute lg:top-2 lg:right-8"
    >
      {UI_TEXT.lesson.explanation.open}
    </button>
  );
}
