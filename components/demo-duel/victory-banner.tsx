import Image from "next/image";
import type { CSSProperties } from "react";
import {
  getVictoryBannerLayers,
  type BannerLayerRole,
  type Placement,
} from "@/lib/game/victory-banner";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./victory-finale.module.css";

const text = UI_TEXT.demoDuel.finale;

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

type VictoryBannerProps = {
  placement: Placement;
  titleId: string;
};

export function VictoryBanner({ placement, titleId }: VictoryBannerProps) {
  const layers = getVictoryBannerLayers(placement);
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
        {/* Angka juara sudah tampil di lencana, jadi tulisan cukup "KAMU JUARA"; nama lengkapnya untuk pembaca layar. */}
        <h2
          id={titleId}
          aria-label={text.fullTitle(placement)}
          className={styles.bannerTitle}
        >
          {text.bannerTitle}
        </h2>
      </div>
    </div>
  );
}
