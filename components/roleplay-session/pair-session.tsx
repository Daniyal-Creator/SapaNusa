"use client";

import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useState } from "react";
import { RECORDER_PROBLEM_MESSAGES } from "@/components/tutor/chat-composer";
import { useGameTour } from "@/hooks/use-game-tour";
import { usePairCall } from "@/hooks/use-pair-call";
import { usePairTranscript } from "@/hooks/use-pair-transcript";
import { useRoleplaySession } from "@/hooks/use-roleplay-session";
import { useTopicCheck } from "@/hooks/use-topic-check";
import type { LobbyIdentity } from "@/lib/adapters/realtime";
import { finishPairSession } from "@/lib/adapters/roleplay-session";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { SessionLayout } from "./session-layout";
import { VideoTile } from "./video-tile";

const text = UI_TEXT.roleplay;

const TOGGLE_CLASSES =
  "grid size-13 shrink-0 place-items-center rounded-full border-2 border-primary bg-page text-danger transition-colors aria-pressed:bg-primary aria-pressed:text-page";

type PairSessionProps = {
  roomCode: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
  self: LobbyIdentity;
  partnerName: string;
  initialCameraOn: boolean;
};

export function PairSession({
  roomCode,
  card,
  languageCode,
  self,
  partnerName,
  initialCameraOn,
}: PairSessionProps) {
  const [hasPartnerJoined, setHasPartnerJoined] = useState(false);
  const session = useRoleplaySession(card, hasPartnerJoined);
  // Sesi berpasangan tidak pernah menampilkan tur sendiri agar lawan bicara tidak menunggu.
  const tour = useGameTour({
    learnerId: self.id,
    context: "roleplay-session",
    canAutoStart: false,
  });
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(initialCameraOn);
  const call = usePairCall({
    roomCode,
    isActive: session.isActive,
    isMicOn,
    isCameraOn,
  });
  const transcript = usePairTranscript({
    roomCode,
    self,
    isRecording: session.isActive && hasPartnerJoined,
    isMicOn,
    onPartnerJoined: () => setHasPartnerJoined(true),
    onLine: session.recordLine,
    onCorrections: session.addCorrections,
  });
  useTopicCheck({
    roomCode,
    lines: session.lines,
    isRunning: session.isActive && hasPartnerJoined,
    onResult: session.reportTopic,
  });
  const notice = transcript.micProblem
    ? RECORDER_PROBLEM_MESSAGES[transcript.micProblem]
    : transcript.hasChunkFailed
      ? text.chunkFailed
      : call.status === "failed"
        ? text.callFailed
        : null;

  return (
    <SessionLayout
      session={session}
      title={UI_TEXT.play.roleplay.title}
      card={card}
      languageCode={languageCode}
      level={self.level}
      partnerName={partnerName}
      transcriptIntro={
        hasPartnerJoined
          ? text.connected(partnerName)
          : text.waitingPartner(partnerName)
      }
      notice={notice}
      tour={tour}
      onFinish={({ outcome, warningCount }) =>
        finishPairSession(roomCode, { outcome, warningCount }).catch(() => null)
      }
      tiles={
        <>
          <VideoTile
            name={partnerName}
            roleName={card.roleB}
            outfit={languageCode}
            isSpeaking={call.isPartnerSpeaking}
            videoTrack={call.media.partner.videoTrack}
            // Sebelum panggilan tersambung, keadaan mikrofon lawan belum diketahui.
            isMicOn={call.status !== "connected" || call.media.partner.isMicOn}
            mood={call.isPartnerSpeaking ? "talk" : "idle"}
          />
          <VideoTile
            name={text.you}
            roleName={card.roleA}
            outfit={languageCode === "jv" ? "su" : "jv"}
            isSpeaking={transcript.isSelfSpeaking}
            videoTrack={call.media.self.videoTrack}
            isMicOn={isMicOn}
            mood={transcript.isSelfSpeaking ? "talk" : "idle"}
            isMirrored
          />
        </>
      }
      controls={
        <div data-guide-target="session-controls" className="flex gap-3">
          <button
            type="button"
            aria-pressed={isMicOn}
            aria-label={
              isMicOn ? text.controls.micOn : text.controls.micOffLabel
            }
            onClick={() => setIsMicOn(!isMicOn)}
            className={TOGGLE_CLASSES}
          >
            {isMicOn ? (
              <Mic className="size-6" />
            ) : (
              <MicOff className="size-6" />
            )}
          </button>
          <button
            type="button"
            aria-pressed={isCameraOn}
            aria-label={
              isCameraOn ? text.controls.cameraOn : text.controls.cameraOffLabel
            }
            onClick={() => setIsCameraOn(!isCameraOn)}
            className={TOGGLE_CLASSES}
          >
            {isCameraOn ? (
              <Video className="size-6" />
            ) : (
              <VideoOff className="size-6" />
            )}
          </button>
        </div>
      }
    />
  );
}
