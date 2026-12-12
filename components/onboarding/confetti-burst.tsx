import type { CSSProperties } from "react";
import styles from "./confetti-burst.module.css";

const PIECE_COUNT = 16;
const PIECE_INDEXES = Array.from({ length: PIECE_COUNT }, (_, index) => index);

// Konfeti sekali jalan untuk merayakan onboarding selesai; tidak muncul bila pengguna memilih gerakan dikurangi.
export function ConfettiBurst() {
  return (
    <div aria-hidden="true" className={styles.burst}>
      {PIECE_INDEXES.map((index) => (
        <span
          key={index}
          className={styles.piece}
          style={{ "--piece-index": index } as CSSProperties}
        />
      ))}
    </div>
  );
}
