import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { Button, IconButton } from "@/components/ui/button";
import type { usePrivacyNarration } from "@/hooks/use-privacy-narration";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.privacy.narrator;

type Narration = ReturnType<typeof usePrivacyNarration>;

type NarrationControlsProps = {
  narration: Omit<Narration, "dispatch">;
  dispatch: Narration["dispatch"];
};

export function NarrationControls({
  narration,
  dispatch,
}: NarrationControlsProps) {
  const { sectionIndex, isPaused, isFinished, isOnLastSection } = narration;
  const PauseIcon = isPaused ? Play : Pause;

  return (
    // Menempel di dasar layar selama balon lebih tinggi dari layar, supaya Jeda dan Lanjutkan selalu terjangkau.
    <div className="sticky bottom-0 z-10 flex items-center gap-2 border-t-[1.5px] border-surface-strong bg-card py-3 sm:gap-3">
      <IconButton
        label={text.back}
        disabled={sectionIndex === 0}
        onClick={() => dispatch({ kind: "went-back" })}
        className="disabled:border-surface-strong disabled:text-disabled"
      >
        <ArrowLeft aria-hidden="true" className="size-5" />
      </IconButton>
      <IconButton
        label={isPaused ? text.resume : text.pause}
        disabled={isFinished}
        onClick={() => dispatch({ kind: "pause-toggled" })}
        className="disabled:border-surface-strong disabled:text-disabled"
      >
        <PauseIcon aria-hidden="true" className="size-5" />
      </IconButton>
      {/* Satu tombol yang sama di semua bagian, supaya fokus keyboard tidak hilang di bagian terakhir. */}
      <Button
        onClick={() =>
          dispatch({ kind: isOnLastSection ? "restarted" : "advanced" })
        }
        className="ml-auto flex-1 sm:flex-none"
      >
        {isOnLastSection ? text.restart : text.next}
        {isOnLastSection ? (
          <RotateCcw aria-hidden="true" className="size-5" />
        ) : (
          <ArrowRight aria-hidden="true" className="size-5" />
        )}
      </Button>
    </div>
  );
}
