import Image from "next/image";
import type { BadgeTierId } from "@/lib/achievement/badges";

// Medali tiap tingkat makin mewah: kertas, buku tertutup, buku terbuka, tumpukan buku, rak buku.
const BADGE_IMAGES: Record<BadgeTierId, string> = {
  tunas: "/images/lencana/medali-tunas.webp",
  penjelajah: "/images/lencana/medali-penjelajah.webp",
  pencerita: "/images/lencana/medali-pencerita.webp",
  duta: "/images/lencana/medali-duta.webp",
  pusaka: "/images/lencana/medali-pusaka.webp",
};

const BADGE_IMAGE_SIZE = 256;

type BadgeEmblemProps = {
  tierId: BadgeTierId;
  className?: string;
};

export function BadgeEmblem({ tierId, className }: BadgeEmblemProps) {
  return (
    <Image
      src={BADGE_IMAGES[tierId]}
      alt=""
      aria-hidden="true"
      width={BADGE_IMAGE_SIZE}
      height={BADGE_IMAGE_SIZE}
      // Kartu bagikan dirender di luar layar, jadi gambar harus sudah termuat sebelum diekspor.
      loading="eager"
      className={`aspect-square h-auto object-contain ${className ?? ""}`}
    />
  );
}
