import { useEffect, useRef, useState } from "react";
import {
  playNusaVoice,
  requestNusaVoice,
  type SpeechRequest,
} from "@/lib/adapters/speech";
import { measureRms } from "@/lib/speech/mic-level";

export type VoiceQueueStatus = "idle" | "speaking";

// Suara Nusa jarang melewati RMS 0,25, jadi angka ini dipetakan ke mulut terbuka penuh.
const FULL_MOUTH_RMS = 0.25;

type QueuedLine = { response: Promise<Response>; signal: AbortSignal };

type AudioGraph = {
  audio: HTMLAudioElement;
  analyser: AnalyserNode;
  samples: Uint8Array<ArrayBuffer>;
};

// Kalimat Nusa diputar berurutan. Suaranya diminta begitu masuk antrean, jadi kalimat berikutnya siap saat kalimat sebelumnya selesai.
export function useNusaVoiceQueue() {
  const [status, setStatus] = useState<VoiceQueueStatus>("idle");
  const [hasFailed, setHasFailed] = useState(false);
  const queueRef = useRef<QueuedLine[]>([]);
  const isPlayingRef = useRef(false);
  const abortRef = useRef(new AbortController());
  const graphRef = useRef<AudioGraph | null>(null);

  // Pengontrol diganti, bukan hanya dibatalkan: React (mode Strict) memasang ulang hook, dan pengontrol yang
  // sudah batal membuat semua suara sesudahnya, termasuk sapaan pembuka, langsung gagal tanpa terdengar.
  useEffect(
    () => () => {
      abortRef.current.abort();
      abortRef.current = new AbortController();
      graphRef.current?.audio.pause();
    },
    [],
  );

  // AudioContext dibuat setelah ketukan pertama pelajar, karena peramban menahan suara sebelum itu.
  function getGraph(): AudioGraph {
    if (graphRef.current) return graphRef.current;
    const audio = new Audio();
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaElementSource(audio).connect(analyser);
    analyser.connect(context.destination);
    graphRef.current = {
      audio,
      analyser,
      samples: new Uint8Array(analyser.fftSize),
    };
    return graphRef.current;
  }

  async function playQueue() {
    if (isPlayingRef.current) return;
    isPlayingRef.current = true;
    setStatus("speaking");
    for (
      let line = queueRef.current.shift();
      line;
      line = queueRef.current.shift()
    ) {
      try {
        await playNusaVoice(await line.response, getGraph().audio);
      } catch {
        // Suara gagal tidak menghentikan sesi: kalimatnya tetap tampil sebagai teks.
        if (!line.signal.aborted) setHasFailed(true);
      }
    }
    isPlayingRef.current = false;
    setStatus("idle");
  }

  function enqueue(request: SpeechRequest) {
    const { signal } = abortRef.current;
    const response = requestNusaVoice(request, signal);
    // Penolakan ditangani saat kalimat diputar; ini mencegah galat "unhandled" selama menunggu giliran.
    response.catch(() => {});
    queueRef.current.push({ response, signal });
    void playQueue();
  }

  // Memotong Nusa: audio berhenti seketika dan kalimat yang belum diputar dibuang.
  function stop() {
    abortRef.current.abort();
    abortRef.current = new AbortController();
    queueRef.current = [];
    const audio = graphRef.current?.audio;
    if (audio) {
      audio.pause();
      audio.dispatchEvent(new Event("ended"));
    }
  }

  // Dibaca tiap frame oleh maskot, jadi tidak disimpan di state agar tidak memicu render ulang.
  function getLevel(): number {
    const graph = graphRef.current;
    if (!graph || graph.audio.paused) return 0;
    return Math.min(
      1,
      measureRms(graph.analyser, graph.samples) / FULL_MOUTH_RMS,
    );
  }

  return {
    status,
    hasFailed,
    enqueue,
    stop,
    getLevel,
  };
}
