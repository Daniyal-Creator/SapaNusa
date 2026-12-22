import styles from "./demo-arena.module.css";

const DIZZY_STAR_COUNT = 3;

type ArenaHitMarkerProps = {
  word: string;
  isCompact?: boolean;
};

/** Ledakan kartun bertulisan "DOR!" atau "POW!" plus bintang pusing di atas kepala yang kena serang. */
export function ArenaHitMarker({
  word,
  isCompact = false,
}: ArenaHitMarkerProps) {
  return (
    <span aria-hidden className={styles.hitMarker}>
      <span className={styles.stars}>
        {Array.from({ length: DIZZY_STAR_COUNT }, (_, index) => (
          <span key={index} className={styles.star}>
            ★
          </span>
        ))}
      </span>
      <span
        className={`${styles.burst} ${isCompact ? styles.burstCompact : ""}`}
      >
        {word}
      </span>
    </span>
  );
}
