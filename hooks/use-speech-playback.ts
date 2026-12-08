import { useState } from "react";
import {
  speakWithNusaVoice,
  type SpeechRate,
  type SpeechRequest,
  type SpeechSynthesizer,
} from "@/lib/adapters/speech";

export type PlaybackStatus = "idle" | "playing" | "failed";

type PlaybackState = { status: PlaybackStatus; rate: SpeechRate | null };

export function useSpeechPlayback(
  synthesize: SpeechSynthesizer = speakWithNusaVoice,
) {
  const [state, setState] = useState<PlaybackState>({
    status: "idle",
    rate: null,
  });

  async function play(request: SpeechRequest) {
    if (state.status === "playing") return;
    setState({ status: "playing", rate: request.rate });
    try {
      await synthesize(request);
      setState({ status: "idle", rate: request.rate });
    } catch {
      setState({ status: "failed", rate: request.rate });
    }
  }

  // Tombol "Dengar" dan "Pelan" masing-masing hanya menampilkan status kecepatannya sendiri.
  function statusOf(rate: SpeechRate): PlaybackStatus {
    return state.rate === rate ? state.status : "idle";
  }

  return { status: state.status, statusOf, play };
}
