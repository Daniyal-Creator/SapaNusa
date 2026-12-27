// Riwayat main dan Laporan Koreksi selalu satu kolom agar laporan terlihat tepat di bawah gulungan.
export type ProfileOverviewSectionId =
  "languages" | "achievements" | "friends" | "invite" | "playRecords";

export type WeightedOverviewSection = {
  id: ProfileOverviewSectionId;
  estimatedHeight: number;
};

export type ProfileOverviewCounts = {
  languageCount: number;
  canAddLanguage: boolean;
  friendCount: number;
  invitedFriendCount: number;
  savedReportCount: number;
};

/** Teman yang tampil di Ringkasan; sisanya dibuka lewat tab Teman. */
export const PROFILE_FRIEND_PREVIEW_COUNT = 8;
const FRIENDS_PER_ROW = 4;

const SECTION_HEADER_HEIGHT = 36;
const SECTION_GAP = 24;
const LANGUAGE_ROW_HEIGHT = 74;
const ADD_LANGUAGE_FOOTER_HEIGHT = 56;
const ACHIEVEMENT_CARD_HEIGHT = 230;
const ACHIEVEMENT_ROADMAP_BUTTON_HEIGHT = 60;
const INVITE_BASE_HEIGHT = 120;
const INVITED_FRIEND_COUNT_LINE_HEIGHT = 28;
const INVITED_FRIEND_ROW_HEIGHT = 44;
const FRIEND_GRID_ROW_HEIGHT = 96;
const FRIEND_CARD_PADDING = 32;
const SEE_ALL_FRIENDS_HEIGHT = 40;
const EMPTY_FRIENDS_HEIGHT = 112;
const EMPTY_STATE_HEIGHT = 108;
// Gulungan riwayat selalu terbuka: dua gagang (2 x 40) dikurangi tumpang tindih kertas (16),
// ditambah kertas berisi 6 baris dan halaman (20 + 312 + 44 + 20).
const HISTORY_SCROLL_OPEN_HEIGHT = 460;
const REPORT_ROW_HEIGHT = 72;

export function estimateOverviewSectionHeights({
  languageCount,
  canAddLanguage,
  friendCount,
  invitedFriendCount,
  savedReportCount,
}: ProfileOverviewCounts): WeightedOverviewSection[] {
  const languagesHeight =
    SECTION_HEADER_HEIGHT +
    Math.max(languageCount, 1) * LANGUAGE_ROW_HEIGHT +
    (canAddLanguage ? ADD_LANGUAGE_FOOTER_HEIGHT : 44);

  const achievementsHeight =
    SECTION_HEADER_HEIGHT +
    Math.max(languageCount, 1) * ACHIEVEMENT_CARD_HEIGHT +
    ACHIEVEMENT_ROADMAP_BUTTON_HEIGHT;

  const friendsHeight =
    SECTION_HEADER_HEIGHT + estimateFriendListHeight(friendCount);

  const inviteHeight =
    SECTION_HEADER_HEIGHT +
    INVITE_BASE_HEIGHT +
    (invitedFriendCount > 0
      ? INVITED_FRIEND_COUNT_LINE_HEIGHT +
        invitedFriendCount * INVITED_FRIEND_ROW_HEIGHT
      : 0);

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
    { id: "friends", estimatedHeight: friendsHeight },
    { id: "invite", estimatedHeight: inviteHeight },
    { id: "playRecords", estimatedHeight: playRecordsHeight },
  ];
}

function estimateFriendListHeight(friendCount: number): number {
  if (friendCount === 0) return EMPTY_FRIENDS_HEIGHT;
  const shownCount = Math.min(friendCount, PROFILE_FRIEND_PREVIEW_COUNT);
  const rowCount = Math.ceil(shownCount / FRIENDS_PER_ROW);
  const seeAllHeight =
    friendCount > PROFILE_FRIEND_PREVIEW_COUNT ? SEE_ALL_FRIENDS_HEIGHT : 0;
  return FRIEND_CARD_PADDING + rowCount * FRIEND_GRID_ROW_HEIGHT + seeAllHeight;
}

function columnHeight(sections: readonly WeightedOverviewSection[]): number {
  if (sections.length === 0) return 0;
  const contentHeight = sections.reduce(
    (sum, section) => sum + section.estimatedHeight,
    0,
  );
  return contentHeight + SECTION_GAP * (sections.length - 1);
}

// Riwayat main dan Laporan Koreksi selalu di puncak kolom kanan agar laporan terlihat tanpa menggulir di desktop.
const PINNED_RIGHT_SECTION: ProfileOverviewSectionId = "playRecords";

/**
 * Membagi bagian ke dua kolom yang seimbang: setiap bagian, sesuai urutannya,
 * masuk ke kolom yang sedang lebih pendek, sehingga tidak ada kolom yang kosong melompong.
 */
export function splitOverviewIntoColumns(
  sections: readonly WeightedOverviewSection[],
): {
  left: ProfileOverviewSectionId[];
  right: ProfileOverviewSectionId[];
} {
  const pinned = sections.filter(({ id }) => id === PINNED_RIGHT_SECTION);
  const left: WeightedOverviewSection[] = [];
  const right: WeightedOverviewSection[] = [...pinned];

  for (const section of sections) {
    if (section.id === PINNED_RIGHT_SECTION) continue;
    const isLeftShorter = columnHeight(left) <= columnHeight(right);
    (isLeftShorter ? left : right).push(section);
  }

  return {
    left: left.map(({ id }) => id),
    right: right.map(({ id }) => id),
  };
}
