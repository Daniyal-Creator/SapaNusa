import { z } from "zod";
import type { LanguageCode } from "@/lib/languages";
import { REGIONAL_LANGUAGES } from "@/lib/map/regional-languages";

// Mode main di Ruang Tunggu Ruang Peran, berurutan seperti tombol toggle di game: tiap ketukan maju satu.
export const ROLEPLAY_MODES = ["matchmaking", "solo", "friend"] as const;

export type RoleplayMode = (typeof ROLEPLAY_MODES)[number];

// Ruang Tunggu yang dibuka dari kartu Ruang Peran langsung siap mencari partner acak.
export const DEFAULT_ROLEPLAY_MODE: RoleplayMode = "matchmaking";

export function getNextRoleplayMode(mode: RoleplayMode): RoleplayMode {
  const index = ROLEPLAY_MODES.indexOf(mode);
  return ROLEPLAY_MODES[(index + 1) % ROLEPLAY_MODES.length];
}

// Teman yang masih di Room harus keluar bila pembuat Room pindah ke mode tanpa teman.
export function isFriendMode(mode: RoleplayMode): boolean {
  return mode === "friend";
}

// Server mengabarkan perubahan Room ke channel-nya supaya teman di Ruang Tunggu ikut berubah.
export const ROOM_LANGUAGE_CHANGED_EVENT = "room:language";
export const ROOM_GUEST_REMOVED_EVENT = "room:guest-removed";

export const guestRemovedSchema = z.object({ userId: z.string() });

// Pemain yang datang dari Matchmaking langsung siap, jadi keduanya bisa langsung memilih kartu.
export const MATCHED_PARAM = "cocok";
export const MATCHED_VALUE = "1";

export type RoleplayLanguageStatus =
  | { kind: "available"; level: number }
  | { kind: "locked"; requiredLessons: number }
  | { kind: "not-learning" }
  | { kind: "soon" };

export type RoleplayLanguageOption = {
  code: string;
  name: string;
  area: string;
  /** Bahasa dengan Materi Lengkap; hanya ini yang bisa dimainkan di Ruang Peran. */
  playableCode: LanguageCode | null;
  status: RoleplayLanguageStatus;
};

type LearnerLanguageState = {
  code: LanguageCode;
  level: number;
  /** Jumlah Pelajaran yang disyaratkan, atau null bila Ruang Peran sudah terbuka. */
  lockedRequirement: number | null;
};

// Semua bahasa di aplikasi tampil di pop up Pilih Bahasa; yang belum bisa dimainkan tampil terkunci.
export function buildRoleplayLanguageOptions(
  learned: readonly LearnerLanguageState[],
): RoleplayLanguageOption[] {
  return REGIONAL_LANGUAGES.map((language) => {
    const base = {
      code: language.code,
      name: language.name,
      area: language.area,
    };
    if (language.mode !== "full") {
      return { ...base, playableCode: null, status: { kind: "soon" } };
    }
    const state = learned.find(({ code }) => code === language.code);
    const status: RoleplayLanguageStatus = !state
      ? { kind: "not-learning" }
      : state.lockedRequirement !== null
        ? { kind: "locked", requiredLessons: state.lockedRequirement }
        : { kind: "available", level: state.level };
    return { ...base, playableCode: language.code, status };
  });
}
