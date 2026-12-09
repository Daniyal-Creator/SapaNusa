import { Mic, SendHorizontal, Square } from "lucide-react";
import { useState, type FormEvent } from "react";
import { IconButton } from "@/components/ui/button";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import type { RecorderProblem } from "@/hooks/use-recorder";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.tutor;
const RING_DELAYS_SECONDS = [0, 0.35];

export const RECORDER_PROBLEM_MESSAGES: Record<RecorderProblem, string> = {
  "permission-denied": UI_TEXT.lesson.speaking.permissionDenied,
  unavailable: UI_TEXT.lesson.speaking.unavailable,
};

type ChatComposerProps = {
  isBusy: boolean;
  isRecording: boolean;
  recorderProblem: RecorderProblem | null;
  hasTranscriptionFailed: boolean;
  onSend: (text: string) => void;
  onToggleRecording: () => void;
};

export function ChatComposer({
  isBusy,
  isRecording,
  recorderProblem,
  hasTranscriptionFailed,
  onSend,
  onToggleRecording,
}: ChatComposerProps) {
  const [draft, setDraft] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (isBusy || !draft.trim()) return;
    onSend(draft);
    setDraft("");
  }

  const problem = recorderProblem
    ? RECORDER_PROBLEM_MESSAGES[recorderProblem]
    : hasTranscriptionFailed
      ? text.transcriptionFailed
      : null;

  return (
    <div className="flex flex-col gap-2">
      {problem && (
        <p
          role="alert"
          className="rounded-xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
        >
          {problem}
        </p>
      )}
      <form onSubmit={submit} className="flex items-center gap-2">
        <label htmlFor="tutor-input" className="sr-only">
          {text.inputLabel}
        </label>
        <input
          id="tutor-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={text.inputPlaceholder}
          autoComplete="off"
          className={`${INPUT_CLASSES} min-w-0 flex-1 rounded-full px-4`}
        />
        <IconButton
          type="submit"
          label={text.send}
          disabled={isBusy || !draft.trim()}
        >
          <SendHorizontal />
        </IconButton>
        <div className="relative size-14 shrink-0">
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
            type="button"
            aria-label={isRecording ? text.micStop : text.micStart}
            onClick={onToggleRecording}
            disabled={isBusy && !isRecording}
            className={`relative grid size-14 place-items-center rounded-full border-[3px] border-page text-page shadow-[0_0_0_2px_var(--color-border-deco),0_4px_0_var(--color-heading)] transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${isRecording ? "bg-danger" : "bg-primary"}`}
          >
            {isRecording ? (
              <Square className="size-5" />
            ) : (
              <Mic className="size-6" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
