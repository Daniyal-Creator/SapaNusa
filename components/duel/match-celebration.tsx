"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Confetti, Spotlights } from "@/components/victory/victory-finale";
import { VictoryBanner } from "@/components/victory/victory-banner";
import styles from "@/components/victory/victory-finale.module.css";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import type { DuelOutcome } from "@/lib/game/duel";
import { getPlayerPlacement } from "@/lib/game/victory-banner";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.duel.celebration;

// Pita masuk, tulisan dibiarkan terbaca sebentar, lalu memudar dan gulungan hasil muncul.
export const CELEBRATION_MS = 4200;
const LEAVE_MS = 400;

// Nusa di pita hanya tampil di HP (di layar lebar kedua maskot arena sudah menunjukkan hasilnya):
// menang melompat gembira, kalah sedih berlinang air mata.
const NUSA_MOODS: Record<DuelOutcome, NusaMood> = {
  win: "happy",
  lose: "sad",
  draw: "happy",
};

type MatchCelebrationProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  /** Dipanggil saat pita mulai memudar, supaya arena yang digelapkan ikut terang lagi bersamaan. */
  onLeave: () => void;
  onFinish: () => void;
};

/**
 * Pita juara dari Coba Adu Kosakata yang muncul sesaat di atas arena setelah duel selesai,
 * tanpa latar sendiri: arena halaman hasil tetap terlihat di belakangnya.
 * Hilang sendiri lalu gulungan hasil muncul; klik di mana saja atau Esc langsung melewatinya.
 */
export function MatchCelebration({
  outcome,
  languageCode,
  onLeave,
  onFinish,
}: MatchCelebrationProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [isLeaving, setIsLeaving] = useState(false);
  // Pewaktu hanya dipasang sekali saat pita muncul, jadi onLeave dibaca lewat event efek.
  const startLeaving = useEffectEvent(onLeave);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    const leaveTimer = window.setTimeout(() => {
      setIsLeaving(true);
      startLeaving();
    }, CELEBRATION_MS - LEAVE_MS);
    const closeTimer = window.setTimeout(() => dialog.close(), CELEBRATION_MS);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(closeTimer);
      dialog.close();
    };
  }, []);

  // StrictMode menutup lalu membuka ulang dialog saat mount; penutupan itu tidak dihitung.
  function handleClose() {
    if (dialogRef.current?.open) return;
    onFinish();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={() => dialogRef.current?.close()}
      className={`${styles.finale} ${styles.celebration} ${isLeaving ? styles.celebrationLeaving : ""}`}
    >
      <Spotlights />
      <div aria-hidden className={styles.shade} />
      <VictoryBanner
        placement={getPlayerPlacement(outcome)}
        titleId={titleId}
        title={text.title[outcome]}
        mascot={
          <Nusa
            outfit={languageCode}
            mood={NUSA_MOODS[outcome]}
            isInteractive={false}
            className="w-full"
          />
        }
      />
      {outcome === "win" && <Confetti />}
    </dialog>
  );
}
