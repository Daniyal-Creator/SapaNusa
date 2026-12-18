import type { CSSProperties, ReactNode } from "react";
import type { DemoContestant, DemoDuelState } from "@/lib/game/demo-duel";
import type { PodiumEntry } from "@/lib/game/victory-banner";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./victory-finale.module.css";

const text = UI_TEXT.demoDuel;

type FinalePodiumProps = {
  /** Urutan naik: entri pertama naik lebih dulu. */
  entries: readonly PodiumEntry[];
  scores: DemoDuelState["scores"];
  avatars: Record<DemoContestant, ReactNode>;
  /** Nama bahasa yang diadu, ditulis di balok juara 1. */
  languageName: string;
};

const CONTESTANT_NAMES: Record<DemoContestant, string> = {
  player: text.playerName,
  nusa: text.nusaName,
};

// Seperti podium F1, juara 2 berdiri di kiri juara 1.
function orderForDisplay(entries: readonly PodiumEntry[]) {
  return entries
    .map((entry, riseOrder) => ({ ...entry, riseOrder }))
    .sort((first, second) => second.placement - first.placement);
}

export function FinalePodium({
  entries,
  scores,
  avatars,
  languageName,
}: FinalePodiumProps) {
  return (
    <ol aria-label={text.finale.podiumLabel} className={styles.podiumRow}>
      {orderForDisplay(entries).map(({ contestant, placement, riseOrder }) => {
        const name = CONTESTANT_NAMES[contestant];
        const isFirst = placement === 1;
        return (
          <li
            key={contestant}
            aria-label={text.finale.placeLabel(name, placement)}
            className={styles.step}
            style={{ "--rise-order": riseOrder } as CSSProperties}
          >
            <div className={styles.contestant}>
              {isFirst && (
                <span aria-hidden className={styles.crown}>
                  {text.finale.crown}
                </span>
              )}
              <span className={styles.name}>{name}</span>
              <span className={styles.score}>{scores[contestant]}</span>
              {avatars[contestant]}
            </div>
            <div
              aria-hidden
              className={`${styles.block} ${isFirst ? styles.blockFirst : styles.blockSecond}`}
            >
              <div className={styles.blockTop} />
              <div className={styles.blockFront}>
                <span className={styles.blockNumber}>{placement}</span>
                <span className={styles.blockStripe} />
                {isFirst && (
                  <span className={styles.blockLabel}>{languageName}</span>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
