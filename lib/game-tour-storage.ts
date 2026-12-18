import {
  GAME_TOUR_SEEN_VALUE,
  getGameTourStorageKey,
  type GameTourContext,
} from "./game-tour";
const storageListeners = new Set<() => void>();

export type TourStorage = Pick<Storage, "getItem" | "setItem">;

export function subscribeGameTourStorage(listener: () => void): () => void {
  storageListeners.add(listener);
  return () => {
    storageListeners.delete(listener);
  };
}

// Bila penyimpanan tidak bisa dibaca (mode privat), anggap sudah dilihat agar tur tidak muncul berulang kali.
export function hasSeenGameTour(
  storage: TourStorage | null,
  context: GameTourContext,
  learnerId: string,
): boolean {
  if (storage === null) return true;
  try {
    return (
      storage.getItem(getGameTourStorageKey(context, learnerId)) ===
      GAME_TOUR_SEEN_VALUE
    );
  } catch {
    return true;
  }
}

export function markGameTourSeen(
  storage: TourStorage | null,
  context: GameTourContext,
  learnerId: string,
): void {
  if (storage === null) return;
  try {
    storage.setItem(
      getGameTourStorageKey(context, learnerId),
      GAME_TOUR_SEEN_VALUE,
    );
    storageListeners.forEach((listener) => listener());
  } catch {
    // Abaikan bila mode privat browser membatasi localStorage.
  }
}

export function readBrowserTourStorage(): TourStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
