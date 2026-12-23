import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import type { NusaPose } from "@/lib/onboarding-mascot";

// Semua maskot di Room (pemain, teman, dan bot) memakai busana daerah asal bahasa yang dipelajari dan dimainkan.
const LANGUAGE_OUTFITS: Record<LanguageCode, NusaOutfit> = {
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

export function getLanguageOutfit(languageCode: LanguageCode): NusaOutfit {
  return LANGUAGE_OUTFITS[languageCode];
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
