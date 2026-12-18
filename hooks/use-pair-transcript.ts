import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { Speaker } from "@/lib/adapters/call";
import { joinRoomChannel, type LobbyIdentity } from "@/lib/adapters/realtime";
import { sendSpeechChunk } from "@/lib/adapters/roleplay-session";
import {
  startSpeechChunks,
  type SpeechChunker,
} from "@/lib/adapters/speech-chunks";
import {
  TRANSCRIPT_CHUNK_EVENT,
  transcriptChunkSchema,
  type TranscriptChunk,
} from "@/lib/game/roleplay-session-events";
import { getRecorderProblem, type RecorderProblem } from "./use-recorder";

type UsePairTranscriptOptions = {
  roomCode: string;
  self: LobbyIdentity;
  /** Merekam ucapan sendiri hanya saat sesi berjalan dan lawan sudah hadir. */
  isRecording: boolean;
  isMicOn: boolean;
  onPartnerJoined: () => void;
  onLine: (speaker: Speaker, text: string) => void;
  onCorrections: (count: number) => void;
};

// Transkrip sesi berpasangan: ucapan sendiri dipotong per giliran dan dikirim ke server,
// ucapan lawan datang lewat channel Room. Kehadiran lawan di channel menandai sesi bisa dimulai,
// jadi sesi tetap berjalan walau panggilan suara LiveKit gagal.
export function usePairTranscript({
  roomCode,
  self,
  isRecording,
  isMicOn,
  onPartnerJoined,
  onLine,
  onCorrections,
}: UsePairTranscriptOptions) {
  const [isSelfSpeaking, setIsSelfSpeaking] = useState(false);
  const [micProblem, setMicProblem] = useState<RecorderProblem | null>(null);
  const [hasChunkFailed, setHasChunkFailed] = useState(false);
  const chunkerRef = useRef<SpeechChunker | null>(null);
  // Potongan sendiri bisa tiba dua kali: lewat channel dan lewat jawaban route.
  const shownChunkIdsRef = useRef(new Set<string>());
  const handlePartnerJoined = useEffectEvent(onPartnerJoined);
  const handleLine = useEffectEvent(onLine);
  const handleCorrections = useEffectEvent(onCorrections);
  const readMicState = useEffectEvent(() => isMicOn);
  const {
    id: selfId,
    name: selfName,
    level: selfLevel,
    outfit: selfOutfit,
  } = self;

  const showChunk = useEffectEvent(
    ({ id, speakerId, text }: TranscriptChunk) => {
      if (shownChunkIdsRef.current.has(id)) return;
      shownChunkIdsRef.current.add(id);
      handleLine(speakerId === selfId ? "self" : "partner", text);
    },
  );

  useEffect(() => {
    const channel = joinRoomChannel(roomCode, {
      id: selfId,
      name: selfName,
      level: selfLevel,
      outfit: selfOutfit,
    });
    const unsubscribe = channel.subscribe((members) => {
      if (members.length > 0) handlePartnerJoined();
    });
    const stopListening = channel.listenForEvents((name, payload) => {
      const chunk = transcriptChunkSchema.safeParse(payload);
      if (name === TRANSCRIPT_CHUNK_EVENT && chunk.success) {
        showChunk(chunk.data);
      }
    });
    return () => {
      stopListening();
      unsubscribe();
    };
  }, [roomCode, selfId, selfName, selfLevel, selfOutfit]);

  const uploadChunk = useEffectEvent(async (audio: Blob) => {
    try {
      const { chunk, correctionCount } = await sendSpeechChunk(roomCode, audio);
      setHasChunkFailed(false);
      if (chunk) showChunk(chunk);
      if (correctionCount > 0) handleCorrections(correctionCount);
    } catch {
      setHasChunkFailed(true);
    }
  });

  useEffect(() => {
    if (!isRecording) return;
    let hasStopped = false;
    void navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (hasStopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const chunker = startSpeechChunks(stream, {
          onChunk: (audio) => void uploadChunk(audio),
          onSpeakingChange: setIsSelfSpeaking,
        });
        chunker.setPaused(!readMicState());
        chunkerRef.current = chunker;
      })
      .catch((cause: unknown) => setMicProblem(getRecorderProblem(cause)));
    return () => {
      hasStopped = true;
      chunkerRef.current?.stop();
      chunkerRef.current = null;
      setIsSelfSpeaking(false);
    };
  }, [isRecording]);

  useEffect(() => {
    chunkerRef.current?.setPaused(!isMicOn);
  }, [isMicOn]);

  return { isSelfSpeaking, micProblem, hasChunkFailed };
}
