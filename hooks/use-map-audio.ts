"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type MapAudioStatus = "idle" | "playing" | "missing";

/**
 * Pemutar audio statis (.mp3) khusus preview peta di landing page.
 * Sengaja terpisah dari layanan suara backend agar tidak memanggil API TTS.
 */
export function useMapAudio() {
  const [status, setStatus] = useState<MapAudioStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setStatus("idle");
    setProgress(0);
    setActiveUrl(null);
  }, []);

  useEffect(() => stop, [stop]);

  const togglePlay = useCallback(
    async (audioUrl: string) => {
      if (status === "playing" && activeUrl === audioUrl) {
        stop();
        return;
      }

      stop();

      try {
        const audio = new Audio(audioUrl);
        audioRef.current = audio;

        audio.ontimeupdate = () => {
          if (audio.duration > 0) {
            setProgress((audio.currentTime / audio.duration) * 100);
          }
        };

        audio.onended = () => {
          audioRef.current = null;
          setStatus("idle");
          setProgress(0);
          setActiveUrl(null);
        };

        audio.onerror = () => {
          audioRef.current = null;
          setStatus("missing");
          setProgress(0);
          setActiveUrl(audioUrl);
        };

        setStatus("playing");
        setActiveUrl(audioUrl);
        await audio.play();
      } catch {
        audioRef.current = null;
        setStatus("missing");
        setProgress(0);
        setActiveUrl(audioUrl);
      }
    },
    [activeUrl, status, stop],
  );

  return { status, progress, activeUrl, togglePlay, stop };
}
