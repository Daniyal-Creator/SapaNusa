import type { ReactNode } from "react";
import { OutfitStill } from "@/components/nusa/outfit-still";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import styles from "./victory-finale.module.css";

const AVATAR_SIZES = "(min-width: 48rem) 10rem, 6rem";

export function PodiumAvatar({ children }: { children: ReactNode }) {
  return <div className={styles.avatar}>{children}</div>;
}

/** Nusa berbusana daerah yang berdiri di atas balok podium. */
export function OutfitAvatar({ outfit }: { outfit: NusaOutfit }) {
  return (
    <PodiumAvatar>
      <OutfitStill outfit={outfit} sizes={AVATAR_SIZES} className="w-full" />
    </PodiumAvatar>
  );
}

/** Pengganti avatar untuk pengunjung demo yang belum punya Akun. */
export function MysteryPodiumAvatar() {
  return (
    <span aria-hidden className={`${styles.avatar} ${styles.mysteryAvatar}`}>
      ?
    </span>
  );
}
