import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  judgeRecording,
  type RecordingDecision,
} from "@/lib/speech/hold-to-talk";
import { measureRms, VOICE_RMS } from "@/lib/speech/mic-level";
import {
  getRecorderProblem,
  MAX_RECORDING_MS,
  type RecorderProblem,
} from "./use-recorder";
import { useQuietMusicWhile } from "./use-quiet-music-while";

const SAMPLE_MS = 50;
const SPACE_KEY = " ";

export type HoldRecording =
  | { decision: "send"; audio: Blob }
  | { decision: Exclude<RecordingDecision, "send"> };

type Microphone = {
  stream: MediaStream;
  analyser: AnalyserNode;
  samples: Uint8Array<ArrayBuffer>;
  close: () => void;
};

type ActiveRecording = { stop: () => void };

type UseHoldToTalkOptions = {
  isEnabled: boolean;
  onPressStart: () => void;
  onRecorded: (recording: HoldRecording) => void;
};

// Spasi diabaikan saat fokus ada di kolom teks, agar tetap bisa dipakai mengetik.
function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA"].includes(target.tagName))
  );
}

async function openMicrophone(): Promise<Microphone> {
  // Peredam gema dan derau membuat Whisper menangkap kata pelajar lebih tepat.
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(analyser);
  return {
    stream,
    analyser,
    samples: new Uint8Array(analyser.fftSize),
    close: () => {
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
    },
  };
}

// Tekan dan tahan (tombol atau Spasi) untuk bicara. Mikrofon dibuka sekali per sesi agar suku kata pertama tidak terpotong.
export function useHoldToTalk({
  isEnabled,
  onPressStart,
  onRecorded,
}: UseHoldToTalkOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [problem, setProblem] = useState<RecorderProblem | null>(null);
  // Musik latar dipelankan agar tidak ikut terekam dan mengganggu transkrip.
  useQuietMusicWhile(isRecording);
  const microphoneRef = useRef<Promise<Microphone> | null>(null);
  const activeRef = useRef<ActiveRecording | null>(null);
  const isHeldRef = useRef(false);
  // Callback terbaru dibaca saat rekaman selesai, karena rekaman dimulai di render sebelumnya.
  const callbacksRef = useRef({ onPressStart, onRecorded });
  useEffect(() => {
    callbacksRef.current = { onPressStart, onRecorded };
  });

  useEffect(
    () => () => {
      activeRef.current?.stop();
      void microphoneRef.current?.then((microphone) => microphone.close());
    },
    [],
  );

  function record(microphone: Microphone) {
    const recorder = new MediaRecorder(microphone.stream);
    const chunks: Blob[] = [];
    const startedAt = Date.now();
    let voicedMs = 0;
    const intervalId = setInterval(() => {
      if (measureRms(microphone.analyser, microphone.samples) >= VOICE_RMS) {
        voicedMs += SAMPLE_MS;
      }
    }, SAMPLE_MS);
    const timeoutId = setTimeout(release, MAX_RECORDING_MS);

    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = () => {
      const decision = judgeRecording({
        durationMs: Date.now() - startedAt,
        voicedMs,
      });
      callbacksRef.current.onRecorded(
        decision === "send"
          ? { decision, audio: new Blob(chunks, { type: recorder.mimeType }) }
          : { decision },
      );
    };
    recorder.start();
    activeRef.current = {
      stop: () => {
        clearInterval(intervalId);
        clearTimeout(timeoutId);
        if (recorder.state !== "inactive") recorder.stop();
      },
    };
    setIsRecording(true);
  }

  async function press() {
    if (!isEnabled || isHeldRef.current) return;
    isHeldRef.current = true;
    setProblem(null);
    callbacksRef.current.onPressStart();
    try {
      microphoneRef.current ??= openMicrophone();
      const microphone = await microphoneRef.current;
      // Tombol bisa sudah dilepas selama izin mikrofon diminta.
      if (isHeldRef.current) record(microphone);
    } catch (cause) {
      microphoneRef.current = null;
      isHeldRef.current = false;
      setProblem(getRecorderProblem(cause));
    }
  }

  function release() {
    isHeldRef.current = false;
    activeRef.current?.stop();
    activeRef.current = null;
    setIsRecording(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key !== SPACE_KEY ||
        event.repeat ||
        isTypingTarget(event.target)
      )
        return;
      event.preventDefault();
      void press();
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === SPACE_KEY && isHeldRef.current) release();
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", release);
    };
  });

  const buttonProps = {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      void press();
    },
    onPointerUp: release,
    onPointerCancel: release,
    // Tahan lama di ponsel membuka menu konteks; itu bukan yang diinginkan di tombol bicara.
    onContextMenu: (event: { preventDefault: () => void }) =>
      event.preventDefault(),
  };

  return { isRecording, problem, buttonProps };
}
