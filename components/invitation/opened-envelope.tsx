import type { RefObject } from "react";
import { ENVELOPE_ART } from "@/lib/invitation-scene/envelope";
import styles from "./invitation-scene.module.css";

type OpenedEnvelopeProps = { envelopeRef: RefObject<HTMLDivElement | null> };

/** Amplop yang sudah terbuka, mengintip dari belakang surat; lapisannya sama dengan amplop di canvas. */
export function OpenedEnvelope({ envelopeRef }: OpenedEnvelopeProps) {
  return (
    <div ref={envelopeRef} aria-hidden="true" className={styles.envelope}>
      <div className={styles.envelopeTilt}>
        <span
          className={styles.envelopeFlap}
          style={{ backgroundImage: `url(${ENVELOPE_ART.flapInside})` }}
        />
        <span
          className={styles.envelopePanel}
          style={{
            backgroundImage: `url(${ENVELOPE_ART.front}), url(${ENVELOPE_ART.back})`,
          }}
        />
      </div>
    </div>
  );
}
