// Header menyusut setelah lewat ambang bawah dan membesar lagi hanya saat hampir di puncak halaman.
// Jaraknya harus lebih besar dari selisih tinggi header (24px): saat header menyusut, konten ikut naik
// dan browser menggeser posisi scroll, jadi ambang tunggal membuat header berkedip bolak-balik.
const CONDENSE_AFTER_SCROLL_PX = 64;
const EXPAND_BEFORE_SCROLL_PX = 8;

export function getNextHeaderCondensed(
  isCondensed: boolean,
  scrollY: number,
): boolean {
  const threshold = isCondensed
    ? EXPAND_BEFORE_SCROLL_PX
    : CONDENSE_AFTER_SCROLL_PX;
  return scrollY > threshold;
}

export type SectionPosition = { id: string; top: number };

// Section aktif adalah section terakhir (urut dari atas) yang bagian atasnya sudah melewati garis aktif.
// Di dasar halaman section terakhir dipilih, karena section pendek di bawah tidak pernah sampai ke garis itu.
export function findActiveSectionId(
  sections: readonly SectionPosition[],
  activationLine: number,
  isAtPageBottom: boolean,
): string | null {
  const lastSection = sections.at(-1);
  if (isAtPageBottom && lastSection) return lastSection.id;

  let activeId: string | null = null;
  for (const section of sections) {
    if (section.top <= activationLine) activeId = section.id;
  }
  return activeId;
}
