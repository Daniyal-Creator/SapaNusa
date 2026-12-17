/** Channel private milik satu Akun; policy di migrasi 0018 memakai bentuk yang sama. */
export function accountTopic(accountId: string): string {
  return `akun:${accountId}`;
}

// Kabar untuk Akun penerima bahwa lonceng atau daftar Teman-nya berubah dan perlu dimuat ulang.
export const NOTIFICATIONS_CHANGED_EVENT = "notifications-changed";
