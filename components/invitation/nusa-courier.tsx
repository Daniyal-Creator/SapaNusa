import type { RefObject } from "react";
import {
  INVITATION_OUTFIT,
  INVITATION_RIG,
} from "@/lib/invitation-scene/mascot";
import { getOutfitStillSrc } from "@/lib/nusa-outfit";
import styles from "./invitation-scene.module.css";

const { width, height } = INVITATION_RIG.stage;
const STAGE_ASPECT_RATIO = `${width} / ${height}`;

type NusaCourierProps = {
  actorRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  isReady: boolean;
  isFinished: boolean;
  isPuzzled: boolean;
};

// Nusa si pengantar surat. Hiasan saja (aria-hidden): isi ceritanya disampaikan lewat teks.
export function NusaCourier({
  actorRef,
  canvasRef,
  isReady,
  isFinished,
  isPuzzled,
}: NusaCourierProps) {
  return (
    <div
      ref={actorRef}
      aria-hidden="true"
      className={styles.actor}
      style={{ aspectRatio: STAGE_ASPECT_RATIO }}
    >
      <span className={styles.groundShadow} />
      {isFinished && !isReady && (
        <span
          className={styles.still}
          style={{
            backgroundImage: `url(${getOutfitStillSrc(INVITATION_OUTFIT)})`,
          }}
        />
      )}
      <canvas ref={canvasRef} data-ready={isReady} className={styles.canvas} />
      {isPuzzled && <QuestionMark />}
    </div>
  );
}

function QuestionMark() {
  return (
    <svg viewBox="0 0 64 88" className={styles.questionMark}>
      <g className="stroke-heading" strokeWidth="20" strokeLinecap="round">
        <path d={QUESTION_CURVE} fill="none" />
        <path d={QUESTION_DOT} />
      </g>
      <g className="stroke-gold" strokeWidth="11" strokeLinecap="round">
        <path d={QUESTION_CURVE} fill="none" />
        <path d={QUESTION_DOT} />
      </g>
    </svg>
  );
}

const QUESTION_CURVE = "M14 28a18 18 0 1 1 26 16c-6 3-8 7-8 14";
const QUESTION_DOT = "M32 76h.01";
