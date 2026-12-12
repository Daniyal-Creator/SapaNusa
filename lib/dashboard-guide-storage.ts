"use client";

import { getGuideStorageKey } from "./dashboard-guide";

const GUIDE_SEEN_VALUE = "seen";
const storageListeners = new Set<() => void>();
const replayListeners = new Set<() => void>();

function emitStorageChange() {
  storageListeners.forEach((listener) => listener());
}

export function subscribeGuideStorage(listener: () => void): () => void {
  storageListeners.add(listener);
  return () => {
    storageListeners.delete(listener);
  };
}

export function hasSeenDashboardGuide(learnerId: string): boolean {
  try {
    return (
      window.localStorage.getItem(getGuideStorageKey(learnerId)) ===
      GUIDE_SEEN_VALUE
    );
  } catch {
    return true;
  }
}

export function markDashboardGuideSeen(learnerId: string): void {
  try {
    window.localStorage.setItem(
      getGuideStorageKey(learnerId),
      GUIDE_SEEN_VALUE,
    );
    emitStorageChange();
  } catch {
    // Abaikan bila mode privat browser membatasi localStorage.
  }
}

export function subscribeGuideReplay(listener: () => void): () => void {
  replayListeners.add(listener);
  return () => {
    replayListeners.delete(listener);
  };
}

export function requestDashboardGuideReplay(): void {
  replayListeners.forEach((listener) => listener());
}
