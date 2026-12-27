"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Logo } from "@/components/shell/logo";
import { useInvitationPuppet } from "@/hooks/use-invitation-puppet";
import { useInvitationScene } from "@/hooks/use-invitation-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSceneFlights } from "@/hooks/use-scene-flights";
import { HOME_PATH } from "@/lib/auth-paths";
import type { Inviter } from "@/lib/db/invitations";
import type { ScreenBox } from "@/lib/invitation-scene/flight";
import { isFinalPhase } from "@/lib/invitation-scene/scene-phase";
import { UI_TEXT } from "@/lib/ui-text";
import { BatikCorners } from "./batik-corners";
import { EmptyEnvelopeMessage } from "./empty-envelope-message";
import { InvitationLetter } from "./invitation-letter";
import styles from "./invitation-scene.module.css";
import { ReportInvitationContext } from "./invitation-verdict";
import { NusaCourier } from "./nusa-courier";
import { OpenedEnvelope } from "./opened-envelope";

const text = UI_TEXT.invitation;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type InvitationSceneProps = {
  /** Pemeriksaan undangan di server; hasilnya dilaporkan lewat InvitationVerdict. */
  children: ReactNode;
};

/** Adegan Nusa membuka surat undangan: berjalan sejak halaman dibuka, lalu mengikuti hasil pemeriksaan. */
export function InvitationScene({ children }: InvitationSceneProps) {
  const actorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const letterRef = useRef<HTMLElement>(null);
  const envelopeRef = useRef<HTMLDivElement>(null);
  const actorDepartureRef = useRef<ScreenBox | null>(null);

  const [inviter, setInviter] = useState<Inviter | null>(null);
  const [hasPressedSkip, setHasPressedSkip] = useState(false);
  const isMotionReduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const { phase, isSettled, startOpening, receiveVerdict, skip } =
    useInvitationScene(actorRef, actorDepartureRef);

  const reportInvitation = useCallback(
    (found: Inviter | null) => {
      setInviter(found);
      receiveVerdict(found !== null);
    },
    [receiveVerdict],
  );

  useEffect(() => {
    if (isMotionReduced) skip();
  }, [isMotionReduced, skip]);

  const isArtReady = useInvitationPuppet(canvasRef, {
    phase,
    isSettled,
    isMotionReduced,
    onReady: startOpening,
    onLoadFailed: skip,
  });
  useSceneFlights(phase, {
    actorRef,
    letterRef,
    envelopeRef,
    actorDepartureRef,
  });

  const isFinished = isFinalPhase(phase);
  const canSkip = !isFinished && !isSettled;

  return (
    <ReportInvitationContext value={reportInvitation}>
      <div data-phase={phase} data-settled={isSettled} className={styles.scene}>
        <BatikCorners />
        <header className={styles.header}>
          <Logo href={HOME_PATH} className="flex" />
          {canSkip && (
            <button
              type="button"
              className="min-h-11 rounded-full px-4 text-sm font-bold text-muted hover:bg-highlight/60 hover:text-primary"
              onClick={() => {
                setHasPressedSkip(true);
                skip();
              }}
            >
              {text.skipAnimation}
            </button>
          )}
        </header>
        <main className={styles.stage}>
          {!isFinished && (
            <p role="status" className="sr-only">
              {text.opening}
            </p>
          )}
          <div className={styles.composition}>
            <NusaCourier
              actorRef={actorRef}
              canvasRef={canvasRef}
              isReady={isArtReady}
              isFinished={isFinished}
              isPuzzled={phase === "empty"}
            />
            {phase === "letter" && inviter && (
              <>
                <OpenedEnvelope envelopeRef={envelopeRef} />
                <InvitationLetter
                  letterRef={letterRef}
                  inviter={inviter}
                  isSettled={isSettled}
                  takesFocus={hasPressedSkip}
                />
              </>
            )}
            {phase === "empty" && (
              <EmptyEnvelopeMessage
                isSettled={isSettled}
                takesFocus={hasPressedSkip}
              />
            )}
          </div>
        </main>
        {children}
      </div>
    </ReportInvitationContext>
  );
}
