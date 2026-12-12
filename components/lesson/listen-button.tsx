import { Volume2 } from "lucide-react";
import type { PlaybackStatus } from "@/hooks/use-speech-playback";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson;

type ListenButtonProps = {
  status: PlaybackStatus;
  onListen: () => void;
  label?: string;
  // Nama untuk pembaca layar bila ada beberapa tombol dengar di satu layar.
  accessibleName?: string;
  // Di tabel kosakata hanya ikon yang muat; nama tombol tetap dari accessibleName.
  iconOnly?: boolean;
};

export function ListenButton({
  status,
  onListen,
  label = text.listen,
  accessibleName,
  iconOnly = false,
}: ListenButtonProps) {
  const isPlaying = status === "playing";
  const visibleLabel = isPlaying ? text.listening : label;
  const shape = iconOnly ? "min-w-11 justify-center" : "gap-2 px-4";

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={onListen}
        aria-disabled={isPlaying}
        aria-label={accessibleName}
        className={`inline-flex min-h-11 items-center rounded-full border-[1.5px] border-accent-brown bg-surface text-sm font-bold text-primary transition-colors hover:bg-highlight ${shape}`}
      >
        <Volume2
          aria-hidden
          className={`size-4 ${isPlaying ? "motion-safe:animate-pulse" : ""}`}
        />
        {!iconOnly && visibleLabel}
      </button>
      {status === "failed" && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.listenFailed}
        </p>
      )}
    </div>
  );
}
