// Riwayat main dan Laporan Koreksi selalu satu kolom agar laporan terlihat tepat di bawah gulungan.
export type ProfileOverviewSectionId =
  "languages" | "achievements" | "invite" | "playRecords";

export type WeightedOverviewSection = {
  id: ProfileOverviewSectionId;
  estimatedHeight: number;
};

export type ProfileOverviewCounts = {
  languageCount: number;
  canAddLanguage: boolean;
  invitedFriendCount: number;
  savedReportCount: number;
};

// Tinggi minimal kolom kiri (px) agar kolom kiri selalu diisi dulu sebelum pindah ke kanan.
export const MIN_LEFT_COLUMN_HEIGHT = 460;

const SECTION_HEADER_HEIGHT = 36;
const SECTION_GAP = 24;
const LANGUAGE_ROW_HEIGHT = 74;
const ADD_LANGUAGE_FOOTER_HEIGHT = 56;
const ACHIEVEMENT_CARD_HEIGHT = 205;
const INVITE_BASE_HEIGHT = 128;
const INVITED_FRIEND_ROW_HEIGHT = 44;
const EMPTY_STATE_HEIGHT = 108;
// Gulungan riwayat dihitung dalam keadaan terbuka; tingginya tetap karena isinya dipaginasi.
const HISTORY_SCROLL_OPEN_HEIGHT = 440;
const REPORT_ROW_HEIGHT = 72;

export function estimateOverviewSectionHeights({
  languageCount,
  canAddLanguage,
  invitedFriendCount,
  savedReportCount,
}: ProfileOverviewCounts): WeightedOverviewSection[] {
  const languagesHeight =
    SECTION_HEADER_HEIGHT +
    Math.max(languageCount, 1) * LANGUAGE_ROW_HEIGHT +
    (canAddLanguage ? ADD_LANGUAGE_FOOTER_HEIGHT : 44);

  const achievementsHeight =
    SECTION_HEADER_HEIGHT +
    Math.max(languageCount, 1) * ACHIEVEMENT_CARD_HEIGHT;

  const inviteHeight =
    SECTION_HEADER_HEIGHT +
    INVITE_BASE_HEIGHT +
    invitedFriendCount * INVITED_FRIEND_ROW_HEIGHT;

  const playRecordsHeight =
    SECTION_HEADER_HEIGHT +
    HISTORY_SCROLL_OPEN_HEIGHT +
    SECTION_GAP +
    SECTION_HEADER_HEIGHT +
    (savedReportCount === 0
      ? EMPTY_STATE_HEIGHT
      : savedReportCount * REPORT_ROW_HEIGHT);

  return [
    { id: "languages", estimatedHeight: languagesHeight },
    { id: "achievements", estimatedHeight: achievementsHeight },
    { id: "invite", estimatedHeight: inviteHeight },
    { id: "playRecords", estimatedHeight: playRecordsHeight },
  ];
}

function columnHeight(sections: readonly WeightedOverviewSection[]): number {
  if (sections.length === 0) return 0;
  const contentHeight = sections.reduce(
    (sum, section) => sum + section.estimatedHeight,
    0,
  );
  return contentHeight + SECTION_GAP * (sections.length - 1);
}

/**
 * Mengisi kolom kiri secara berurutan terlebih dahulu; begitu kolom kiri sudah penuh
 * dan penambahan bagian berikutnya membuat kedua kolom makin timpang, sisanya pindah ke kanan.
 */
export function splitOverviewIntoColumns(
  sections: readonly WeightedOverviewSection[],
  minLeftHeight: number = MIN_LEFT_COLUMN_HEIGHT,
): {
  left: ProfileOverviewSectionId[];
  right: ProfileOverviewSectionId[];
} {
  if (sections.length === 0) return { left: [], right: [] };

  let splitIndex = 1;

  while (splitIndex < sections.length) {
    const currentLeft = columnHeight(sections.slice(0, splitIndex));
    const currentRight = columnHeight(sections.slice(splitIndex));
    const candidateLeft = columnHeight(sections.slice(0, splitIndex + 1));
    const candidateRight = columnHeight(sections.slice(splitIndex + 1));

    const leftStillHasRoom = candidateLeft <= minLeftHeight;
    const improvesOrTiesBalance =
      Math.abs(candidateLeft - candidateRight) <=
      Math.abs(currentLeft - currentRight);

    if (!leftStillHasRoom && !improvesOrTiesBalance) break;

    splitIndex += 1;
  }

  return {
    left: sections.slice(0, splitIndex).map(({ id }) => id),
    right: sections.slice(splitIndex).map(({ id }) => id),
  };
}
