"use client";

import Image from "next/image";
import { useState } from "react";
import {
  getLayerSrc,
  NUSA_RIGS,
  type NusaOutfit,
} from "@/components/nusa/rigs";

const PHOTO_SIZES = {
  large: "size-24 border-[3px] lg:size-32",
  medium: "size-20 border-[3px] sm:size-24",
  podium: "size-13 border-[3px] sm:size-18",
  small: "size-10 border-2",
} as const;

type ProfileAvatarProps = {
  outfit: NusaOutfit;
  photoUrl: string | null;
  /** Teks alternatif foto; avatar Nusa bersifat dekoratif. */
  name: string;
  size?: keyof typeof PHOTO_SIZES;
};

/** Foto Profil bila ada dan berhasil dimuat; selain itu avatar Nusa berbaju adat. */
export function ProfileAvatar({
  outfit,
  photoUrl,
  name,
  size = "large",
}: ProfileAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showsPhoto = photoUrl !== null && photoUrl !== failedUrl;

  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-full border-gold bg-surface shadow-button ${PHOTO_SIZES[size]}`}
    >
      {showsPhoto ? (
        // Foto sudah dikecilkan saat diunggah dan URL bertandanya berganti setiap muat, jadi optimasi Next tidak berguna.
        <Image
          src={photoUrl}
          alt={name}
          fill
          unoptimized
          className="object-cover"
          onError={() => setFailedUrl(photoUrl)}
        />
      ) : (
        // Lapisan kepala berukuran sama dengan badan penuh, jadi diperbesar dan diletakkan di atas agar kepala mengisi lingkaran.
        <span
          aria-hidden="true"
          className="absolute top-[6%] left-1/2 w-[106%] -translate-x-1/2 bg-contain bg-no-repeat"
          style={{
            aspectRatio: NUSA_RIGS[outfit].aspectRatio,
            backgroundImage: `url(${getLayerSrc(outfit, "head")})`,
          }}
        />
      )}
    </span>
  );
}
