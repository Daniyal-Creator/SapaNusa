import { Volume2 } from "lucide-react";
import type { PlaybackStatus } from "@/hooks/use-speech-playback";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson;

type ListenButtonProps = {
  status: PlaybackStatus;
  onListen: () => void;
  label?: string;
};

export function ListenButton({
  status,
  onListen,
  label = text.listen,
}: ListenButtonProps) {
  const isPlaying = status === "playing";

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={onListen}
        aria-disabled={isPlaying}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-accent-brown bg-surface px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight"
      >
        <Volume2
          className={`size-4 ${isPlaying ? "motion-safe:animate-pulse" : ""}`}
        />
        {isPlaying ? text.listening : label}
      </button>
      {status === "failed" && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.listenFailed}
        </p>
      )}
    </div>
  );
}
