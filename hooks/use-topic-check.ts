import { useEffect, useEffectEvent, useRef } from "react";
import { checkTopicOnServer } from "@/lib/adapters/roleplay-session";
import { MAX_TOPIC_CHECK_LINES } from "@/lib/game/roleplay-session-events";
import type { TranscriptLine } from "./use-roleplay-session";

export const TOPIC_CHECK_INTERVAL_MS = 30_000;

type UseTopicCheckOptions = {
  roomCode: string;
  lines: TranscriptLine[];
  isRunning: boolean;
  onResult: (isOnTopic: boolean, hint: string) => void;
};

// AI memeriksa percakapan terakhir secara berkala, hanya bila ada ucapan baru.
// Bila AI gagal, Peringatan keluar topik tetap memakai patokan frasa kunci.
export function useTopicCheck({
  roomCode,
  lines,
  isRunning,
  onResult,
}: UseTopicCheckOptions) {
  const checkedLineIdRef = useRef(0);
  const readLines = useEffectEvent(() => lines);
  const handleResult = useEffectEvent(onResult);

  useEffect(() => {
    if (!isRunning) return;
    const intervalId = setInterval(() => {
      const recent = readLines().slice(-MAX_TOPIC_CHECK_LINES);
      const lastId = recent.at(-1)?.id ?? 0;
      if (lastId <= checkedLineIdRef.current) return;
      checkedLineIdRef.current = lastId;
      checkTopicOnServer(
        roomCode,
        recent.map(({ text }) => text),
      )
        .then(({ onTopic, hint }) => handleResult(onTopic, hint))
        .catch(() => undefined);
    }, TOPIC_CHECK_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isRunning, roomCode]);
}
