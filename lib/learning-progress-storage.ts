"use client";

import {
  PENDING_COMPLETION_STORAGE_KEY,
  type PendingLessonCompletion,
  type SavedUnitProgress,
} from "@/components/learn/path-geometry";

const listeners = new Set<() => void>();

function emitProgressChange() {
  listeners.forEach((listener) => listener());
}

export function subscribeLearningProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readUnitProgressRaw(storageKey: string): string | null {
  try {
    return window.sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

export function saveUnitProgress(
  storageKey: string,
  progress: SavedUnitProgress,
): void {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(progress));
    emitProgressChange();
  } catch {
    // Abaikan bila mode privat browser membatasi sessionStorage.
  }
}

export function readPendingLessonCompletionRaw(): string | null {
  try {
    return window.sessionStorage.getItem(PENDING_COMPLETION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function recordPendingLessonCompletion(
  completion: PendingLessonCompletion,
): void {
  try {
    window.sessionStorage.setItem(
      PENDING_COMPLETION_STORAGE_KEY,
      JSON.stringify(completion),
    );
    emitProgressChange();
  } catch {
    // Abaikan bila mode privat browser membatasi sessionStorage.
  }
}

export function clearPendingLessonCompletion(): void {
  try {
    window.sessionStorage.removeItem(PENDING_COMPLETION_STORAGE_KEY);
    emitProgressChange();
  } catch {
    // Abaikan bila mode privat browser membatasi sessionStorage.
  }
}
