"use client";

// sessionStorage: pop-up cukup sekali per kunjungan, dan muncul lagi di kunjungan berikutnya selama Hari Beruntun masih putus.
const SEEN_VALUE = "seen";
const listeners = new Set<() => void>();

function getStorageKey(learnerId: string): string {
  return `sapanusa:balik-belajar:${learnerId}`;
}

export function subscribeComebackSeen(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hasSeenComeback(learnerId: string): boolean {
  try {
    return (
      window.sessionStorage.getItem(getStorageKey(learnerId)) === SEEN_VALUE
    );
  } catch {
    return true;
  }
}

export function markComebackSeen(learnerId: string): void {
  try {
    window.sessionStorage.setItem(getStorageKey(learnerId), SEEN_VALUE);
    listeners.forEach((listener) => listener());
  } catch {
    // Abaikan bila mode privat browser membatasi sessionStorage.
  }
}
