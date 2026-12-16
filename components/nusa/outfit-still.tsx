import Image from "next/image";
import {
  getOutfitStillSrc,
  OUTFIT_STILL_SIZE,
  type NusaOutfit,
} from "@/lib/nusa-outfit";

// Gambar diam sudah dipertajam dan dikompresi; kualitas tinggi menjaga garis tepinya tetap bersih.
const STILL_QUALITY = 90;

type OutfitStillProps = {
  outfit: NusaOutfit;
  /** Lebar tampilan per breakpoint, supaya browser memilih ukuran srcset yang pas (termasuk 2× retina). */
  sizes: string;
  /** Atur lebar lewat sini; tinggi mengikuti rasio gambar. */
  className?: string;
};

// Nusa berbusana daerah sebagai satu gambar ringan untuk bagian yang tidak perlu animasi wajah.
// Hiasan saja (alt kosong) dan dimuat malas karena letaknya di bawah layar pertama.
export function OutfitStill({ outfit, sizes, className }: OutfitStillProps) {
  return (
    <Image
      src={getOutfitStillSrc(outfit)}
      alt=""
      width={OUTFIT_STILL_SIZE.width}
      height={OUTFIT_STILL_SIZE.height}
      sizes={sizes}
      quality={STILL_QUALITY}
      className={`h-auto ${className ?? ""}`}
    />
  );
}
