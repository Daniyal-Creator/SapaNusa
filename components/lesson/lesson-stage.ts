/** Kolom soal: selebar layar di HP; di layar lebar menyisakan ruang di kiri untuk Nusa yang berdiri di tanah. */
export const LESSON_COLUMN_CLASSES =
  "mx-auto w-full max-w-question lg:pr-4 lg:pl-88";

/**
 * Di layar lebar Nusa keluar dari panel dan berdiri besar di tanah lapang pemandangan, menghadap soal di kanannya.
 * Jarak bawahnya cukup agar kakinya tidak tertutup bilah hasil jawaban. Bagian data-upright dibalik lagi supaya
 * tanda tanya dan not musik tetap terbaca. Tanda seru pada fixed diperlukan karena CSS module Nusa memasang relative.
 */
export const GROUNDED_NUSA_CLASSES =
  "lg:fixed! lg:bottom-28 lg:left-[max(3.5rem,calc(50%-35rem))] lg:w-68 lg:-scale-x-100 max-xl:lg:w-56 compact-desktop:w-48 lg:[&_[data-upright]]:-scale-x-100";
