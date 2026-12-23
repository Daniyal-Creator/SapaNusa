import { LoaderCircle, Mic } from "lucide-react";
import type { Ref } from "react";
import type { SpeakingPhase } from "@/hooks/use-speaking-question";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson.speaking;

const BAR_COUNT = 12;
const BAR_DELAY_SECONDS = 0.06;
const RING_DELAYS_SECONDS = [0, 0.4];

const HINTS: Record<SpeakingPhase, string> = {
  idle: text.hint.idle,
  recording: text.hint.recording,
  checking: text.hint.checking,
  judged: "",
};

type MicControlProps = {
  phase: SpeakingPhase;
  onToggle: () => void;
  ref?: Ref<HTMLButtonElement>;
};

export function MicControl({ phase, onToggle, ref }: MicControlProps) {
  const isRecording = phase === "recording";
  const isBusy = phase === "checking" || phase === "judged";

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative size-28">
        {isRecording &&
          RING_DELAYS_SECONDS.map((delay) => (
            <span
              key={delay}
              aria-hidden
              style={{ animationDelay: `${delay}s` }}
              className="absolute inset-0 rounded-full border-[3px] border-gold motion-safe:animate-ring motion-reduce:hidden"
            />
          ))}
        <button
          ref={ref}
          type="button"
          aria-label={isRecording ? text.micStop : text.micStart}
          aria-disabled={isBusy}
          onClick={onToggle}
          className={`relative grid size-28 place-items-center rounded-full border-4 border-page text-page shadow-[0_0_0_3px_var(--color-border-deco),0_6px_0_var(--color-heading)] transition-colors ${isRecording ? "bg-danger" : "bg-primary"} ${isBusy ? "cursor-default" : "cursor-pointer"}`}
        >
          {phase === "checking" ? (
            <LoaderCircle className="size-10 motion-safe:animate-spin" />
          ) : (
            <Mic className="size-11" />
          )}
        </button>
      </div>
      {isRecording && (
        <div aria-hidden className="flex h-7 items-end gap-1">
          {Array.from({ length: BAR_COUNT }, (_, index) => (
            <span
              key={index}
              style={{ animationDelay: `${index * BAR_DELAY_SECONDS}s` }}
              className="h-7 w-1.5 origin-bottom rounded-sm bg-primary-active motion-safe:animate-bar"
            />
          ))}
        </div>
      )}
      <p
        role="status"
        className="rounded-full bg-card px-4 py-1.5 text-sm font-bold text-muted empty:invisible"
      >
        {HINTS[phase]}
      </p>
    </div>
  );
}
