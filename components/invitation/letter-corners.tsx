import styles from "./invitation-letter.module.css";

const CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** Sulur dan melati emas di keempat sudut kertas; satu gambar yang dicerminkan. */
export function LetterCorners() {
  return CORNERS.map((corner) => (
    <svg
      key={corner}
      data-corner={corner}
      viewBox="0 0 96 96"
      aria-hidden="true"
      className={styles.corner}
    >
      <path
        d="M6 90V30C6 16 16 6 30 6H90C74 12 62 14 50 24C40 32 32 40 24 50C14 62 12 74 6 90Z"
        className="fill-highlight/70 stroke-border-deco"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 66C14 44 26 40 30 48C33 55 24 58 23 52M66 14C44 14 40 26 48 30C55 33 58 24 52 23"
        fill="none"
        className="stroke-bronze"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {PETAL_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="24"
          cy="16"
          rx="4.5"
          ry="7.5"
          transform={`rotate(${angle} 24 24)`}
          className="fill-gold stroke-bronze"
          strokeWidth="1.5"
        />
      ))}
      <circle cx="24" cy="24" r="3.5" className="fill-cta" />
    </svg>
  ));
}

const PETAL_ANGLES = [0, 72, 144, 216, 288];
