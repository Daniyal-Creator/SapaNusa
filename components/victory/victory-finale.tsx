"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Button, buttonClassName } from "@/components/ui/button";
import { createConfettiPieces } from "@/lib/confetti";
import type { DuelOutcome } from "@/lib/game/duel";
import {
  getPlayerPlacement,
  getPodiumEntries,
  type PodiumContestant,
} from "@/lib/game/victory-banner";
import { UI_TEXT } from "@/lib/ui-text";
import { FinalePodium, type PodiumProfile } from "./finale-podium";
import { VictoryBanner } from "./victory-banner";
import styles from "./victory-finale.module.css";

const text = UI_TEXT.victoryFinale;

const CONFETTI_PIECE_COUNT = 42;
const CONFETTI_COLORS = [
  "var(--color-gold)",
  "var(--color-gold-light)",
  "var(--color-paddy-light)",
  "var(--color-bronze-light)",
  "var(--color-page)",
] as const;

type VictoryFinaleProps = {
  /** Hasil dari sisi pemain di perangkat ini. */
  outcome: DuelOutcome;
  languageName: string;
  contestants: Record<PodiumContestant, PodiumProfile>;
  message: string;
  /** Baris kecil di bawah pesan, misalnya skor akhir. */
  detail?: string;
  /** Ajakan utama di samping tombol Lanjut, beserta keterangannya. */
  callToAction?: { label: string; href: string; hint: string };
  onClose: () => void;
};

export function Confetti() {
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

export function Spotlights() {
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

/**
 * Layar penutup duel: panggung podium layar penuh, lalu banner juara di depannya.
 * Dialog bawaan browser memberi Esc, fokus tertahan, dan lapisan teratas.
 */
export function VictoryFinale({
  outcome,
  languageName,
  contestants,
  message,
  detail,
  callToAction,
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
        <span className={styles.kicker}>{text.kicker}</span>
        <p className={styles.stageTitle}>{text.stageTitle}</p>
      </header>

      <div className={styles.stage}>
        <div aria-hidden className={styles.floor} />
        <FinalePodium
          entries={getPodiumEntries(outcome)}
          contestants={contestants}
          languageName={languageName}
        />
      </div>

      <div aria-hidden className={styles.shade} />
      <VictoryBanner placement={placement} titleId={titleId} />
      {outcome !== "lose" && <Confetti />}

      <footer className={styles.footer}>
        <p className={styles.message}>
          {message}
          {detail && <span className={styles.finalScore}>{detail}</span>}
        </p>
        <div className={styles.actions}>
          {callToAction && (
            <Link
              href={callToAction.href}
              onClick={closeBeforeLeaving}
              className={buttonClassName("gold")}
            >
              {callToAction.label}
            </Link>
          )}
          <Button
            variant="secondary"
            autoFocus
            onClick={() => dialogRef.current?.close()}
          >
            {text.next}
          </Button>
        </div>
        {callToAction && <p className={styles.hint}>{callToAction.hint}</p>}
      </footer>
    </dialog>
  );
}
