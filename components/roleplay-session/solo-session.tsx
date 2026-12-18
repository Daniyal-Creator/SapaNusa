"use client";

import { finishSoloSession } from "@/app/main/ruang-peran/actions";
import { ChatComposer } from "@/components/tutor/chat-composer";
import { useGameTour } from "@/hooks/use-game-tour";
import { useRoleplaySession } from "@/hooks/use-roleplay-session";
import { useSoloPartner } from "@/hooks/use-solo-partner";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { SessionLayout } from "./session-layout";
import { VideoTile } from "./video-tile";

const text = UI_TEXT.roleplay;

type SoloSessionProps = {
  learnerId: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
  level: number;
};

export function SoloSession({
  learnerId,
  card,
  languageCode,
  level,
}: SoloSessionProps) {
  // Waktu sesi Solo pertama baru berjalan setelah tur selesai atau dilewati.
  const tour = useGameTour({
    learnerId,
    context: "roleplay-session",
    canAutoStart: true,
  });
  const session = useRoleplaySession(card, !tour.isHoldingStart);
  const partner = useSoloPartner({
    card,
    languageCode,
    lines: session.lines,
    isActive: session.isActive,
    onLine: session.recordLine,
    onCorrection: session.recordCorrection,
  });
  const isRecording = partner.recorder.status === "recording";

  return (
    <SessionLayout
      session={session}
      title={text.soloTitle}
      card={card}
      languageCode={languageCode}
      level={level}
      partnerName={UI_TEXT.nusaName}
      transcriptIntro={text.soloConnected}
      tour={tour}
      onFinish={async (summary) => {
        const result = await finishSoloSession({ cardId: card.id, ...summary });
        return result.ok ? result.reportPath : null;
      }}
      tiles={
        <>
          <VideoTile
            name={UI_TEXT.nusaName}
            roleName={card.roleB}
            outfit={languageCode}
            isSpeaking={partner.isPartnerSpeaking}
            videoTrack={null}
            isMicOn
            mood={partner.isPartnerSpeaking ? "talk" : "wave"}
          />
          <VideoTile
            name={text.you}
            roleName={card.roleA}
            outfit={languageCode === "jv" ? "su" : "jv"}
            isSpeaking={isRecording}
            videoTrack={null}
            isMicOn
            mood={isRecording ? "talk" : "idle"}
          />
        </>
      }
      controls={
        <div
          data-guide-target="session-controls"
          className="flex w-full min-w-0 flex-col gap-1 lg:w-auto lg:flex-2"
        >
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
