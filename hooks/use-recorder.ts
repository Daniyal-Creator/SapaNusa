import { useEffect, useRef, useState } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import { useQuietMusicWhile } from "./use-quiet-music-while";

export const MAX_RECORDING_MS = 15_000;

type RecorderStatus = "idle" | "recording";
export type RecorderProblem = "permission-denied" | "unavailable";

export const RECORDER_PROBLEM_MESSAGES: Record<RecorderProblem, string> = {
  "permission-denied": UI_TEXT.lesson.speaking.permissionDenied,
  unavailable: UI_TEXT.lesson.speaking.unavailable,
};

export function getRecorderProblem(cause: unknown): RecorderProblem {
  const isDenied =
    cause instanceof DOMException &&
    (cause.name === "NotAllowedError" || cause.name === "SecurityError");

  return isDenied ? "permission-denied" : "unavailable";
}

export function useRecorder(onRecorded: (audio: Blob) => void) {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [problem, setProblem] = useState<RecorderProblem | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Musik latar dipelankan agar tidak ikut terekam dan mengganggu penilaian ucapan.
  useQuietMusicWhile(status === "recording");

  // Menutup mikrofon bila pemain meninggalkan soal saat masih merekam, tanpa memanggil onRecorded.
  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
      const recorder = recorderRef.current;
      if (!recorder) return;
      recorder.onstop = null;
      recorder.stream.getTracks().forEach((track) => track.stop());
      if (recorder.state !== "inactive") recorder.stop();
    };
  }, []);

  function stop() {
    recorderRef.current?.stop();
  }

  function record(stream: MediaStream) {
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      clearTimeout(timeoutRef.current);
      stream.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      setStatus("idle");
      onRecorded(new Blob(chunks, { type: recorder.mimeType }));
    };

    recorderRef.current = recorder;
    recorder.start();
    setStatus("recording");
    timeoutRef.current = setTimeout(stop, MAX_RECORDING_MS);
  }

  async function start() {
    setProblem(null);
    let stream: MediaStream | null = null;

    try {
      // Peredam gema dan derau membuat Whisper menangkap kata pelajar lebih tepat.
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      record(stream);
    } catch (cause) {
      stream?.getTracks().forEach((track) => track.stop());
      setProblem(getRecorderProblem(cause));
    }
  }

  return { status, problem, start, stop };
}
