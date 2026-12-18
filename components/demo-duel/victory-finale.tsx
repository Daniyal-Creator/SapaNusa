"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Nusa } from "@/components/nusa/nusa";
import { OutfitStill } from "@/components/nusa/outfit-still";
import type { NusaOutfit as NusaRigOutfit } from "@/components/nusa/rigs";
import { Button, buttonClassName } from "@/components/ui/button";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { createConfettiPieces } from "@/lib/confetti";
import { findDemoOutfit } from "@/lib/demo-outfits";
import type { DuelOutcome } from "@/lib/game/duel";
import type { DemoDuelState } from "@/lib/game/demo-duel";
import {
  getPlayerPlacement,
  getPodiumEntries,
} from "@/lib/game/victory-banner";
import { withPreferredLanguage } from "@/lib/language-query";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";
import { FinalePodium } from "./finale-podium";
import { VictoryBanner } from "./victory-banner";
import styles from "./victory-finale.module.css";

const text = UI_TEXT.demoDuel;

const CONFETTI_PIECE_COUNT = 42;
const CONFETTI_COLORS = [
  "var(--color-gold)",
  "var(--color-gold-light)",
  "var(--color-paddy-light)",
  "var(--color-bronze-light)",
  "var(--color-page)",
] as const;
const AVATAR_SIZES = "(min-width: 48rem) 10rem, 6rem";

type VictoryFinaleProps = {
  language: RegionalLanguage;
  outcome: DuelOutcome;
  scores: DemoDuelState["scores"];
  nusaOutfit: NusaRigOutfit;
  onClose: () => void;
};

function Confetti() {
  const [pieces] = useState(() =>
    createConfettiPieces(
      CONFETTI_PIECE_COUNT,
      CONFETTI_COLORS.length,
      Math.random,
    ),
  );
  return (
    <div aria-hidden className={styles.confetti}>
      {pieces.map((piece, index) => (
        <span
          key={index}
          className={`${styles.piece} ${piece.isRound ? styles.pieceRound : ""}`}
          style={
            {
              "--start": `${piece.startPercent}%`,
              "--drift": `${piece.driftRem}rem`,
              "--delay": `${piece.delayMs}ms`,
              "--duration": `${piece.durationMs}ms`,
              backgroundColor: CONFETTI_COLORS[piece.colorIndex],
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function Spotlights() {
  return (
    <>
      <div
        aria-hidden
        className={`${styles.spotlight} ${styles.spotlightLeft}`}
      />
      <div
        aria-hidden
        className={`${styles.spotlight} ${styles.spotlightCenter}`}
      />
      <div
        aria-hidden
        className={`${styles.spotlight} ${styles.spotlightRight}`}
      />
    </>
  );
}

// Nusa di podium memakai baju adat bahasa yang diadu; bahasa tanpa gambar baju memakai Nusa animasi.
function NusaAvatar({
  language,
  nusaOutfit,
  isWinner,
}: {
  language: RegionalLanguage;
  nusaOutfit: NusaRigOutfit;
  isWinner: boolean;
}): ReactNode {
  const outfit = findDemoOutfit(language.code);
  return (
    <div className={styles.avatar}>
      {outfit ? (
        <OutfitStill outfit={outfit} sizes={AVATAR_SIZES} className="w-full" />
      ) : (
        <Nusa
          outfit={nusaOutfit}
          mood={isWinner ? "happy" : "wave"}
          isInteractive={false}
          className="w-full"
        />
      )}
    </div>
  );
}

/**
 * Layar penutup duel demo: panggung podium layar penuh, lalu banner juara di depannya.
 * Dialog bawaan browser memberi Esc, fokus tertahan, dan lapisan teratas.
 */
export function VictoryFinale({
  language,
  outcome,
  scores,
  nusaOutfit,
  onClose,
}: VictoryFinaleProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const placement = getPlayerPlacement(outcome);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // StrictMode menutup lalu membuka ulang dialog saat mount; penutupan itu tidak dihitung.
  function handleClose() {
    if (dialogRef.current?.open) return;
    onClose();
  }

  // Dialog berada di lapisan teratas browser, jadi ditutup dulu supaya loading pindah halaman terlihat.
  function closeBeforeLeaving() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      className={styles.finale}
    >
      <Spotlights />
      <header className={styles.heading}>
        <span className={styles.kicker}>{text.finale.kicker}</span>
        <p className={styles.stageTitle}>{text.finale.stageTitle}</p>
      </header>

      <div className={styles.stage}>
        <div aria-hidden className={styles.floor} />
        <FinalePodium
          entries={getPodiumEntries(outcome)}
          scores={scores}
          languageName={language.name}
          avatars={{
            player: (
              <span
                aria-hidden
                className={`${styles.avatar} ${styles.mysteryAvatar}`}
              >
                ?
              </span>
            ),
            nusa: (
              <NusaAvatar
                language={language}
                nusaOutfit={nusaOutfit}
                isWinner={outcome === "lose"}
              />
            ),
          }}
        />
      </div>

      <div aria-hidden className={styles.shade} />
      <VictoryBanner placement={placement} titleId={titleId} />
      {outcome !== "lose" && <Confetti />}

      <footer className={styles.footer}>
        <p className={styles.message}>
          {text.finale.message[outcome]}
          <span className={styles.finalScore}>
            {text.result.finalScore(scores.player, scores.nusa)}
          </span>
        </p>
        <div className={styles.actions}>
          <Link
            href={withPreferredLanguage(SIGN_UP_PATH, language.code)}
            onClick={closeBeforeLeaving}
            className={buttonClassName("gold")}
          >
            {text.finale.rematch}
          </Link>
          <Button
            variant="secondary"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            {text.finale.next}
          </Button>
        </div>
        <p className={styles.hint}>{text.finale.rematchHint}</p>
      </footer>
    </dialog>
  );
}
