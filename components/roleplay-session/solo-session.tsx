"use client";

import { ChatComposer } from "@/components/tutor/chat-composer";
import { useRoleplaySession } from "@/hooks/use-roleplay-session";
import { useSoloPartner } from "@/hooks/use-solo-partner";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { SessionLayout } from "./session-layout";
import { VideoTile } from "./video-tile";

const text = UI_TEXT.roleplay;

type SoloSessionProps = {
  card: RoleplayCard;
  languageCode: LanguageCode;
  level: number;
};

export function SoloSession({ card, languageCode, level }: SoloSessionProps) {
  const session = useRoleplaySession(card);
  const partner = useSoloPartner({
    card,
    languageCode,
    level,
    lines: session.lines,
    isActive: session.isActive,
    onLine: session.recordLine,
    onCorrections: session.addCorrections,
  });
  const isRecording = partner.recorder.status === "recording";

  return (
    <SessionLayout
      session={session}
      title={text.soloTitle}
      roomCode={null}
      card={card}
      languageCode={languageCode}
      level={level}
      partnerName={UI_TEXT.nusaName}
      transcriptIntro={text.soloConnected}
      tiles={
        <>
          <VideoTile
            name={UI_TEXT.nusaName}
            roleName={card.roleB}
            outfit={languageCode}
            isSpeaking={partner.isPartnerSpeaking}
            isCameraOn={false}
            isMicOn
            mood={partner.isPartnerSpeaking ? "talk" : "wave"}
          />
          <VideoTile
            name={text.you}
            roleName={card.roleA}
            outfit={languageCode === "jv" ? "su" : "jv"}
            isSpeaking={isRecording}
            isCameraOn={false}
            isMicOn
            mood={isRecording ? "talk" : "idle"}
          />
        </>
      }
      controls={
        <div className="flex w-full min-w-0 flex-col gap-1 lg:w-auto lg:flex-2">
          {partner.hasReplyFailed && (
            <p role="alert" className="text-xs font-bold text-danger">
              {UI_TEXT.tutor.replyFailed}
            </p>
          )}
          <ChatComposer
            isBusy={partner.isBusy || !session.isActive}
            isRecording={isRecording}
            recorderProblem={partner.recorder.problem}
            hasTranscriptionFailed={partner.hasTranscriptionFailed}
            onSend={partner.send}
            onToggleRecording={
              isRecording ? partner.recorder.stop : partner.recorder.start
            }
          />
        </div>
      }
    />
  );
}
