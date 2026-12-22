import type { CSSProperties } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./nusa-reading-loader.module.css";

const text = UI_TEXT.pageTransition;
const LAYER_DIRECTORY = "/nusa/loading";
const LOADING_DOT_COUNT = 3;

type LoaderLayer =
  | "base"
  | "body"
  | "page-left"
  | "page-right"
  | "hands"
  | "head"
  | "eyes-open"
  | "eyelids"
  | "glasses";

function NusaLayer({
  layer,
  className,
}: {
  layer: LoaderLayer;
  className?: string;
}) {
  return (
    <span
      className={`${styles.layer} ${className ?? ""}`}
      style={{ backgroundImage: `url(${LAYER_DIRECTORY}/${layer}.webp)` }}
    />
  );
}

type NusaReadingLoaderProps = {
  /** Nama halaman tujuan, misalnya "Daftar" atau "Kenalan dulu". */
  destinationName: string;
  /** Navigasi yang selesai sebelum jeda ini tidak menampilkan loading, jadi layar tidak berkedip. */
  delayMs: number;
};

// Nusa Sunda membaca buku di atas tikar. Lapisan gambarnya disusun di kanvas yang sama,
// jadi cukup ditumpuk; gerakan napas, kedip, dan balik halaman diatur di CSS module.
export function NusaReadingLoader({
  destinationName,
  delayMs,
}: NusaReadingLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{ "--show-delay": `${delayMs}ms` } as CSSProperties}
      className={styles.overlay}
    >
      <div className={styles.scene}>
        <p className={styles.bubble}>{text.message(destinationName)}</p>
        <div aria-hidden="true" className={styles.nusa}>
          <NusaLayer layer="base" />
          <span className={styles.upperBody}>
            <NusaLayer layer="body" />
            <NusaLayer layer="page-left" />
            <NusaLayer layer="page-right" />
            <NusaLayer layer="page-right" className={styles.flippingPage} />
            <NusaLayer layer="hands" />
            <span className={styles.head}>
              <NusaLayer layer="head" />
              <NusaLayer layer="eyes-open" className={styles.openEyes} />
              <NusaLayer layer="eyelids" className={styles.eyelids} />
              <NusaLayer layer="glasses" />
            </span>
          </span>
        </div>
        <span aria-hidden="true" className={styles.dots}>
          {Array.from({ length: LOADING_DOT_COUNT }, (_, index) => (
            <span key={index} className={styles.dot} />
          ))}
        </span>
      </div>
    </div>
  );
}
