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

// Versi 480 px untuk kartu bagikan, karena medali 256 px tampak buram saat digambar besar.
const LARGE_BADGE_IMAGES: Record<BadgeTierId, string> = {
  tunas: "/images/lencana/medali-tunas-besar.webp",
  penjelajah: "/images/lencana/medali-penjelajah-besar.webp",
  pencerita: "/images/lencana/medali-pencerita-besar.webp",
  duta: "/images/lencana/medali-duta-besar.webp",
  pusaka: "/images/lencana/medali-pusaka-besar.webp",
};

const LARGE_BADGE_IMAGE_SIZE = 480;

type BadgeEmblemProps = {
  tierId: BadgeTierId;
  /** Medali resolusi tinggi, untuk kartu bagikan yang diunduh sebagai gambar. */
  isLarge?: boolean;
  className?: string;
};

export function BadgeEmblem({
  tierId,
  isLarge = false,
  className,
}: BadgeEmblemProps) {
  const size = isLarge ? LARGE_BADGE_IMAGE_SIZE : BADGE_IMAGE_SIZE;

  return (
    <Image
      src={(isLarge ? LARGE_BADGE_IMAGES : BADGE_IMAGES)[tierId]}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      // Kartu bagikan dirender di luar layar, jadi gambar harus sudah termuat sebelum diekspor.
      loading="eager"
      className={`aspect-square h-auto object-contain ${className ?? ""}`}
    />
  );
}
