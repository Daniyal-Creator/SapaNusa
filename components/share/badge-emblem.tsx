import type { BadgeTierId } from "@/lib/achievement/badges";
import { MedalImage } from "./medal-image";

// Medali tiap tingkat makin mewah: lembar bertunas, buku tertutup, buku terbuka, tumpukan buku, rak pusaka.
const BADGE_IMAGES: Record<BadgeTierId, string> = {
  tunas: "/images/lencana/medali-natural-tunas.webp",
  penjelajah: "/images/lencana/medali-natural-penjelajah.webp",
  pencerita: "/images/lencana/medali-natural-pencerita.webp",
  duta: "/images/lencana/medali-natural-duta.webp",
  pusaka: "/images/lencana/medali-natural-pusaka.webp",
};

type BadgeEmblemProps = {
  tierId: BadgeTierId;
  learnerName?: string;
  /** Medali resolusi penuh, untuk kartu bagikan yang diunduh sebagai gambar. */
  isLarge?: boolean;
  className?: string;
};

export function BadgeEmblem({
  tierId,
  learnerName,
  isLarge,
  className,
}: BadgeEmblemProps) {
  return (
    <MedalImage
      src={BADGE_IMAGES[tierId]}
      learnerName={learnerName}
      isLarge={isLarge}
      className={className}
    />
  );
}
