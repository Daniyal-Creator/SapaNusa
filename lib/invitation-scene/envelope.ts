import type { RigBox } from "@/lib/nusa-rig";

const ART_FOLDER = "/nusa/undangan";

/**
 * Lapisan amplop dan surat. Untuk mengganti placeholder dengan aset final, cukup timpa berkasnya
 * dengan nama dan rasio yang sama; animasinya tidak perlu diubah.
 */
export const ENVELOPE_ART = {
  /** Dinding belakang, terlihat dari dalam. */
  back: `${ART_FOLDER}/amplop-belakang.svg`,
  /** Kantong depan yang menutupi separuh bawah surat. */
  front: `${ART_FOLDER}/amplop-depan.svg`,
  /** Sisi alamat, terlihat saat amplop dibalik. */
  address: `${ART_FOLDER}/amplop-alamat.svg`,
  /** Tutup segitiga dari luar, saat amplop tertutup. */
  flapOutside: `${ART_FOLDER}/amplop-tutup-luar.svg`,
  /** Tutup segitiga dari dalam, saat amplop terbuka. */
  flapInside: `${ART_FOLDER}/amplop-tutup-dalam.svg`,
  seal: `${ART_FOLDER}/segel-lilin.svg`,
  foldedLetter: `${ART_FOLDER}/surat-terlipat.svg`,
} as const;

export type EnvelopeLayer = keyof typeof ENVELOPE_ART;

// Ukuran dalam piksel rakitan Nusa, relatif terhadap titik tengah amplop.
export const ENVELOPE_SIZE = { width: 340, height: 226 } as const;
export const FLAP_HEIGHT = 138;
export const SEAL_SIZE = 78;
export const FOLDED_LETTER_SIZE = { width: 304, height: 196 } as const;
/** Sejauh ini surat naik dari dalam amplop saat ditarik penuh. */
export const LETTER_PULL_DISTANCE = 236;
/** Surat turun sampai tertutup kantong depan, supaya isi amplop belum ketahuan sebelum waktunya. */
export const HIDDEN_LETTER_RISE = -0.5;

export function getEnvelopeBox(center: { x: number; y: number }): RigBox {
  const { width, height } = ENVELOPE_SIZE;
  return {
    x: center.x - width / 2,
    y: center.y - height / 2,
    width,
    height,
  };
}

/** Kotak surat terlipat; `rise` 0 berarti masih di dalam amplop, 1 berarti sudah ditarik penuh. */
export function getFoldedLetterBox(
  center: { x: number; y: number },
  rise: number,
): RigBox {
  const { width, height } = FOLDED_LETTER_SIZE;
  return {
    x: center.x - width / 2,
    y: center.y - height / 2 - rise * LETTER_PULL_DISTANCE,
    width,
    height,
  };
}
