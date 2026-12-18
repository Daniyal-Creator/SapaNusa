import type { LanguageCode } from "@/lib/languages";
import { findOutfitForProvince, type NusaOutfit } from "@/lib/nusa-outfit";
import type { NusaPose } from "@/lib/onboarding-mascot";

// Pemain yang provinsinya belum punya busana mendapat salah satu Nusa ini, tetap sama tiap kali masuk.
const FALLBACK_OUTFITS = [
  "sunda",
  "jawa",
] as const satisfies readonly NusaOutfit[];

// Bot memakai busana daerah asal bahasa yang dimainkan, seolah pemain dari daerah itu yang bergabung.
const BOT_OUTFITS: Record<LanguageCode, NusaOutfit> = {
  jv: "jawa",
  su: "sunda",
};

/** Pose diam di antara reaksi: Nusa hanya bernapas, berkedip, dan mengayun ekor. */
export const LOBBY_REST_POSE: NusaPose = "calm";
/** Maskot melambai saat baru masuk ruang tunggu. */
export const LOBBY_JOIN_POSE: NusaPose = "greeting";
const READY_POSE: NusaPose = "cheer";

/** Hal-hal di ruang tunggu yang membuat maskot bereaksi. */
export type MascotSignals = {
  isReady: boolean;
  partnerId: string | null;
};

function sumCharCodes(text: string): number {
  return [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export function pickPlayerOutfit(
  province: string,
  playerId: string,
): NusaOutfit {
  return (
    findOutfitForProvince(province) ??
    FALLBACK_OUTFITS[sumCharCodes(playerId) % FALLBACK_OUTFITS.length]
  );
}

export function getBotOutfit(languageCode: LanguageCode): NusaOutfit {
  return BOT_OUTFITS[languageCode];
}

export function areSameSignals(
  first: MascotSignals,
  second: MascotSignals,
): boolean {
  return (
    first.isReady === second.isReady && first.partnerId === second.partnerId
  );
}

/**
 * Pose yang dimainkan maskot saat keadaan ruang tunggu berubah, atau null bila tidak ada yang perlu
 * dirayakan: sorak saat siap lebih diutamakan daripada lambaian untuk pemain lain yang baru masuk.
 */
export function pickLobbyReaction(
  previous: MascotSignals,
  next: MascotSignals,
): NusaPose | null {
  if (next.isReady && !previous.isReady) return READY_POSE;
  if (next.partnerId && next.partnerId !== previous.partnerId) {
    return LOBBY_JOIN_POSE;
  }
  return null;
}
