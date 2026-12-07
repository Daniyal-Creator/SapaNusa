"use client";

import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useState } from "react";
import { usePairCall } from "@/hooks/use-pair-call";
import { useRoleplaySession } from "@/hooks/use-roleplay-session";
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
  level: number;
  partnerName: string;
  initialCameraOn: boolean;
};

export function PairSession({
  roomCode,
  card,
  languageCode,
  level,
  partnerName,
  initialCameraOn,
}: PairSessionProps) {
  const session = useRoleplaySession(card);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(initialCameraOn);
  const speaking = usePairCall({
    card,
    languageCode,
    isActive: session.isActive,
    isMicOn,
    onLine: session.recordLine,
    onCorrections: session.addCorrections,
  });

  return (
    <SessionLayout
      session={session}
      title={UI_TEXT.play.roleplay.title}
      roomCode={roomCode}
      card={card}
      languageCode={languageCode}
      level={level}
      partnerName={partnerName}
      transcriptIntro={text.connected(partnerName)}
      tiles={
        <>
          <VideoTile
            name={partnerName}
            roleName={card.roleB}
            outfit={languageCode}
            isSpeaking={speaking.partner}
            isCameraOn={false}
            isMicOn
            mood={speaking.partner ? "talk" : "idle"}
          />
          <VideoTile
            name={text.you}
            roleName={card.roleA}
            outfit={languageCode === "jv" ? "su" : "jv"}
            isSpeaking={speaking.self}
            isCameraOn={isCameraOn}
            isMicOn={isMicOn}
            mood={speaking.self ? "talk" : "idle"}
          />
        </>
      }
      controls={
        <>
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
        </>
      }
    />
  );
}
