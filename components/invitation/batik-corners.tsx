import { KawungPatch } from "@/components/landing/nusantara-ornaments";
import styles from "./invitation-scene.module.css";

const CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** Batik kawung samar yang memudar dari keempat sudut halaman. */
export function BatikCorners() {
  return (
    <div aria-hidden="true" className={styles.backdrop}>
      {CORNERS.map((corner) => (
        <span key={corner} data-corner={corner} className={styles.batikCorner}>
          <KawungPatch className="size-full" />
        </span>
      ))}
    </div>
  );
}
