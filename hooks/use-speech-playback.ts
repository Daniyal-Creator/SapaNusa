import { useState } from "react";
import {
  speakWithNusaVoice,
  type SpeechRate,
  type SpeechRequest,
  type SpeechSynthesizer,
} from "@/lib/adapters/speech";
import { endSpeechNotice, startSpeechNotice } from "@/lib/speech-notice";

// "loading": suara sedang disiapkan server dan belum terdengar; "playing": suaranya sudah terdengar.
export type PlaybackStatus = "idle" | "loading" | "playing" | "failed";

type PlaybackState = { status: PlaybackStatus; rate: SpeechRate | null };

export function isPlaybackBusy(status: PlaybackStatus): boolean {
  return status === "loading" || status === "playing";
}

export function useSpeechPlayback(
  synthesize: SpeechSynthesizer = speakWithNusaVoice,
) {
  const [state, setState] = useState<PlaybackState>({
    status: "idle",
    rate: null,
  });

  async function play(request: SpeechRequest) {
    if (isPlaybackBusy(state.status)) return;
    setState({ status: "loading", rate: request.rate });
    const playbackId = startSpeechNotice(request.text);
    try {
      await synthesize(request, () =>
        setState({ status: "playing", rate: request.rate }),
      );
      setState({ status: "idle", rate: request.rate });
    } catch {
      setState({ status: "failed", rate: request.rate });
    } finally {
      endSpeechNotice(playbackId);
    }
  }

  // Tombol "Dengar" dan "Pelan" masing-masing hanya menampilkan status kecepatannya sendiri.
  function statusOf(rate: SpeechRate): PlaybackStatus {
    return state.rate === rate ? state.status : "idle";
  }

  return {
    status: state.status,
    isBusy: isPlaybackBusy(state.status),
    statusOf,
    play,
  };
}
