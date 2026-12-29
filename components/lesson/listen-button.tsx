import { LoaderCircle, Volume2 } from "lucide-react";
import { SoundWave } from "@/components/ui/sound-wave";
import {
  isPlaybackBusy,
  type PlaybackStatus,
} from "@/hooks/use-speech-playback";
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

const STATUS_LABELS: Partial<Record<PlaybackStatus, string>> = {
  loading: text.preparingSound,
  playing: text.listening,
};

// Suara Nusa butuh waktu disiapkan, jadi tombol menunjukkan tiga keadaan: menyiapkan (ikon berputar),
// sedang diputar (gelombang suara bergerak, tombol menyala kuning), dan diam.
export function ListenButton({
  status,
  onListen,
  label = text.listen,
  accessibleName,
  iconOnly = false,
}: ListenButtonProps) {
  const isBusy = isPlaybackBusy(status);
  const statusLabel = STATUS_LABELS[status];
  const shape = iconOnly ? "min-w-11 justify-center" : "gap-2 px-4";
  const tone =
    status === "playing"
      ? "border-heading bg-gold text-heading"
      : status === "loading"
        ? "border-accent-brown bg-highlight text-primary"
        : "border-accent-brown bg-surface text-primary hover:bg-highlight";

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={onListen}
        aria-disabled={isBusy}
        aria-label={accessibleName}
        className={`inline-flex min-h-11 items-center rounded-full border-[1.5px] text-sm font-bold transition-colors ${shape} ${tone}`}
      >
        <StatusIcon status={status} />
        {!iconOnly && (statusLabel ?? label)}
      </button>
      {/* Tombol ikon saja tidak punya tulisan, jadi keadaannya diumumkan lewat teks tersembunyi. */}
      {iconOnly && (
        <span role="status" className="sr-only">
          {statusLabel}
        </span>
      )}
      {status === "failed" && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.listenFailed}
        </p>
      )}
    </div>
  );
}

function StatusIcon({ status }: { status: PlaybackStatus }) {
  if (status === "loading") {
    return (
      <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />
    );
  }
  if (status === "playing") {
    return <SoundWave barClassName="bg-heading" className="h-4" />;
  }
  return <Volume2 aria-hidden className="size-4" />;
}
