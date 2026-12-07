import { connection } from "next/server";
import type { Preferences } from "@/lib/validators/preferences";
import { DEMO_PLAY_HISTORY, DEMO_PREFERENCES } from "./fixtures";

export type PlayHistoryEntry = {
  id: string;
  game: "duel" | "roleplay" | "ai-practice";
  title: string;
  playedAt: string;
  result: string;
  xp: number;
};

type PreferenceStore = Map<string, Preferences>;

const globalForPreferences = globalThis as typeof globalThis & {
  sapanusaPreferences?: PreferenceStore;
};

// shortcut: preferensi disimpan di memori server dan hilang saat server dimulai ulang; ganti dengan kolom profiles lewat Drizzle.
function getStore(): PreferenceStore {
  globalForPreferences.sapanusaPreferences ??= new Map();
  return globalForPreferences.sapanusaPreferences;
}

export async function getPreferences(learnerId: string): Promise<Preferences> {
  // Preferensi bisa berubah kapan saja, jadi selalu dibaca per permintaan, bukan saat prerender.
  await connection();
  return getStore().get(learnerId) ?? DEMO_PREFERENCES;
}

export async function updatePreferences(
  learnerId: string,
  patch: Partial<Preferences>,
): Promise<Preferences> {
  const next = { ...(await getPreferences(learnerId)), ...patch };
  getStore().set(learnerId, next);
  return next;
}

// shortcut: riwayat main dari data contoh yang sengaja kosong; ganti dengan query xp_events dan rooms saat backend dipasang.
export async function getPlayHistory(
  learnerId: string,
): Promise<PlayHistoryEntry[]> {
  void learnerId;
  return DEMO_PLAY_HISTORY;
}
