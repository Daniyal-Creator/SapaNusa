import type { DuelOutcome } from "@/lib/game/duel";
import type { NusaOutfit } from "@/lib/nusa-outfit";

/** Letak maskot di gambar, sebagai bagian dari lebar dan tinggi gambar: tengah badan dan puncak kepala. */
export type MascotAnchor = { centerX: number; top: number };

export type MascotRole = "player" | "opponent";

/** Gambar maskot di kartu hasil Adu Kosakata, beserta letak tiap maskot untuk papan namanya. */
export type DuelMascotArt = {
  src: string;
  width: number;
  height: number;
  anchors: Partial<Record<MascotRole, MascotAnchor>>;
};

const SINGLE_MASCOT = { player: { centerX: 0.51, top: 0 } };
// Yang tersungkur kepalanya di kiri, ekornya mencuat di kanan; papan nama ditaruh di atas kepalanya.
const FALLEN_MASCOT = { player: { centerX: 0.38, top: 0.32 } };
const HUGGING_MASCOTS = {
  player: { centerX: 0.28, top: 0 },
  opponent: { centerX: 0.72, top: 0 },
};

function art(
  name: string,
  width: number,
  height: number,
  anchors: DuelMascotArt["anchors"],
): DuelMascotArt {
  return { src: `/nusa/duel-share/${name}.webp`, width, height, anchors };
}

// Gambar pose dari ilustrator (dipotong dari lembar rujukan pengguna), baru untuk busana Jawa dan Sunda.
const DUEL_MASCOT_ART: Partial<
  Record<NusaOutfit, Record<DuelOutcome, DuelMascotArt>>
> = {
  jawa: {
    win: art("jawa-win", 507, 658, SINGLE_MASCOT),
    lose: art("jawa-lose", 696, 535, FALLEN_MASCOT),
    draw: art("jawa-draw", 671, 573, HUGGING_MASCOTS),
  },
  sunda: {
    win: art("sunda-win", 530, 707, SINGLE_MASCOT),
    lose: art("sunda-lose", 708, 526, FALLEN_MASCOT),
    draw: art("sunda-draw", 695, 661, HUGGING_MASCOTS),
  },
};

/** Gambar pose ilustrator untuk busana dan hasil ini; null bila busananya belum dibuatkan. */
export function findDuelMascotArt(
  outfit: NusaOutfit,
  outcome: DuelOutcome,
): DuelMascotArt | null {
  return DUEL_MASCOT_ART[outfit]?.[outcome] ?? null;
}
