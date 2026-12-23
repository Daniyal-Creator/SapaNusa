import { Check, X } from "lucide-react";
import type { OptionState } from "@/components/ui/answer-option";

const FIRST_LETTER_CODE = "A".charCodeAt(0);

const RING_CLASSES: Record<OptionState, string> = {
  idle: "border-primary",
  selected: "border-primary bg-primary",
  correct: "border-page",
  wrong: "border-page",
  revealed: "border-success text-success",
};

function RingContent({ state }: { state: OptionState }) {
  switch (state) {
    case "idle":
      return null;
    case "selected":
      return <span className="size-2 rounded-full bg-page" />;
    case "wrong":
      return <X className="size-4 stroke-3" />;
    case "correct":
    case "revealed":
      return <Check className="size-4 stroke-3" />;
  }
}

type OptionMarkerProps = {
  optionIndex: number;
  state: OptionState;
};

/** Bulatan pilihan dan huruf A sampai D di depan jawaban. Hiasan saja; keadaannya sudah dibaca dari tombolnya. */
export function OptionMarker({ optionIndex, state }: OptionMarkerProps) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center gap-2 font-heading text-base lg:text-xl"
    >
      <span
        className={`hidden size-6 place-items-center rounded-full border-2 sm:grid lg:size-7 ${RING_CLASSES[state]}`}
      >
        <RingContent state={state} />
      </span>
      <span className="grid size-6 place-items-center rounded-full border-[1.5px] sm:size-7 border-border-deco bg-card text-heading lg:size-9">
        {String.fromCharCode(FIRST_LETTER_CODE + optionIndex)}
      </span>
    </span>
  );
}
