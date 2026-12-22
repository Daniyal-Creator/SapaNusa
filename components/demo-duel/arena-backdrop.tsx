import Image from "next/image";
import {
  getArenaBackdropSources,
  type ArenaBackdrop as ArenaBackdropName,
} from "@/lib/game/demo-arena";
import styles from "./demo-arena.module.css";

type ArenaBackdropProps = {
  backdrop: ArenaBackdropName;
};

// Potongan HP berdiri tegak, ilustrasi desktop melebar; gambar yang tersembunyi tidak ikut diunduh.
export function ArenaBackdrop({ backdrop }: ArenaBackdropProps) {
  const sources = getArenaBackdropSources(backdrop);
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      <Image
        src={sources.phone}
        alt=""
        fill
        priority
        sizes="100vw"
        className={`${styles.backdropImage} md:hidden`}
      />
      <Image
        src={sources.desktop}
        alt=""
        fill
        sizes="100vw"
        className={`${styles.backdropImage} hidden md:block`}
      />
      <div className={styles.backdropSoftener} />
    </div>
  );
}
