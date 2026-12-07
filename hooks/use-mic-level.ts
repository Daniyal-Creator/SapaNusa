import { useEffect, useRef, useState } from "react";
import { getRecorderProblem, type RecorderProblem } from "./use-recorder";

type MicTestStatus = "idle" | "testing";

// Suara bicara biasa jarang melewati RMS 0,25, jadi angka ini dipetakan ke meter penuh.
const FULL_METER_RMS = 0.25;

function measureRms(analyser: AnalyserNode, samples: Uint8Array<ArrayBuffer>) {
  analyser.getByteTimeDomainData(samples);
  let sumOfSquares = 0;
  for (const sample of samples) {
    const centered = (sample - 128) / 128;
    sumOfSquares += centered * centered;
  }
  return Math.sqrt(sumOfSquares / samples.length);
}

export function useMicLevel() {
  const [status, setStatus] = useState<MicTestStatus>("idle");
  const [problem, setProblem] = useState<RecorderProblem | null>(null);
  const [level, setLevel] = useState(0);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  function stop() {
    stopRef.current();
    stopRef.current = () => {};
    setStatus("idle");
    setLevel(0);
  }

  async function start() {
    setProblem(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      let frameId = 0;

      const tick = () => {
        setLevel(Math.min(1, measureRms(analyser, samples) / FULL_METER_RMS));
        frameId = requestAnimationFrame(tick);
      };
      tick();

      stopRef.current = () => {
        cancelAnimationFrame(frameId);
        stream.getTracks().forEach((track) => track.stop());
        void context.close();
      };
      setStatus("testing");
    } catch (cause) {
      setProblem(getRecorderProblem(cause));
    }
  }

  return { status, problem, level, start, stop };
}
