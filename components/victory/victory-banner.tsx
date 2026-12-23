import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import {
  getVictoryBannerLayers,
  type BannerLayerRole,
  type Placement,
} from "@/lib/game/victory-banner";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./victory-finale.module.css";

const text = UI_TEXT.victoryFinale;

// Lebar banner minimal 30rem dan paling lebar 92% tinggi layar, sama dengan aturan di CSS modulnya.
const BANNER_SIZES = "max(min(100vw, 92vh), 30rem)";

const LAYER_CLASSES: Partial<Record<BannerLayerRole, string>> = {
  sparkle: styles.layerSparkle,
  nusa: styles.layerNusa,
  number: styles.layerNumber,
};

const RIBBON_CLASSES: Record<Placement, string> = {
  1: styles.ribbonFirst,
  2: styles.ribbonSecond,
};

// Lapisan bergambar Nusa dan lencana nomor juara; diganti maskot hidup saat banner dipakai di duel.
const MASCOT_LAYER_ROLES: readonly BannerLayerRole[] = [
  "nusa",
  "badge",
  "number",
];

type VictoryBannerProps = {
  placement: Placement;
  titleId: string;
  /** Tulisan di pita; bawaannya "KAMU JUARA" untuk demo. */
  title?: string;
  /** Maskot yang menggantikan gambar Nusa dan lencana bawaan, misalnya Nusa berbusana bahasa yang dimainkan. */
  mascot?: ReactNode;
};

export function VictoryBanner({
  placement,
  titleId,
  title,
  mascot,
}: VictoryBannerProps) {
  const layers = getVictoryBannerLayers(placement).filter(
    ({ role }) => !mascot || !MASCOT_LAYER_ROLES.includes(role),
  );
  return (
    <div className={styles.bannerArea}>
      <div
        aria-hidden
        className={`${styles.ribbonExtension} ${RIBBON_CLASSES[placement]}`}
      />
      <div className={styles.banner}>
        {layers.map(({ role, src }, layerIndex) => {
          const style =
            role === "sparkle"
              ? ({ "--sparkle-order": layerIndex } as CSSProperties)
              : undefined;
          return (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes={BANNER_SIZES}
              style={style}
              className={`${styles.layer} ${LAYER_CLASSES[role] ?? ""}`}
            />
          );
        })}
        {mascot && <div className={styles.layerMascot}>{mascot}</div>}
        {title ? (
          <h2 id={titleId} className={styles.bannerTitleWide}>
            {title}
          </h2>
        ) : (
          // Angka juara sudah tampil di lencana, jadi tulisan cukup "KAMU JUARA"; nama lengkapnya untuk pembaca layar.
          <h2
            id={titleId}
            aria-label={text.fullTitle(placement)}
            className={styles.bannerTitle}
          >
            {text.bannerTitle}
          </h2>
        )}
      </div>
    </div>
  );
}
