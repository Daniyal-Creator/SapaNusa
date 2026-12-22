import type { DuelOutcome } from "./duel";

/** Ukuran lapisan WebP banner juara. Semua lapisan ditumpuk di titik (0,0) dengan ukuran yang sama. */
export const VICTORY_BANNER_SIZE = { width: 1536, height: 576 } as const;

const BANNER_ASSET_DIR = "/demo-duel";

export type Placement = 1 | 2;

export type BannerLayerRole =
  "ribbon" | "trim" | "sparkle" | "nusa" | "badge" | "number";

export type BannerLayer = { role: BannerLayerRole; src: string };

type LayerFile = { role: BannerLayerRole; file: string };

const LAYER_FILES: Record<Placement, readonly LayerFile[]> = {
  1: [
    { role: "ribbon", file: "ribbon" },
    { role: "trim", file: "trim" },
    { role: "sparkle", file: "sparkle-1" },
    { role: "sparkle", file: "sparkle-2" },
    { role: "sparkle", file: "sparkle-3" },
    { role: "sparkle", file: "sparkle-4" },
    { role: "nusa", file: "nusa" },
    { role: "badge", file: "badge" },
    { role: "number", file: "number" },
  ],
  2: [
    { role: "ribbon", file: "ribbon" },
    { role: "sparkle", file: "sparkle-1" },
    { role: "nusa", file: "nusa" },
    { role: "badge", file: "badge" },
    { role: "number", file: "number" },
  ],
};

/** Lapisan banner diurutkan dari paling belakang ke paling depan. */
export function getVictoryBannerLayers(
  placement: Placement,
): readonly BannerLayer[] {
  return LAYER_FILES[placement].map(({ role, file }) => ({
    role,
    src: `${BANNER_ASSET_DIR}/juara-${placement}/${file}.webp`,
  }));
}

/** Seri dihitung juara 1 bersama, jadi pemain hanya turun ke juara 2 saat kalah. */
export function getPlayerPlacement(outcome: DuelOutcome): Placement {
  return outcome === "lose" ? 2 : 1;
}

export type PodiumContestant = "player" | "opponent";

export type PodiumEntry = {
  contestant: PodiumContestant;
  placement: Placement;
};

/** Urutan naik ke podium: juara 1 lebih dulu, lalu juara 2. Saat seri keduanya juara 1. */
export function getPodiumEntries(outcome: DuelOutcome): readonly PodiumEntry[] {
  if (outcome === "draw") {
    return [
      { contestant: "player", placement: 1 },
      { contestant: "opponent", placement: 1 },
    ];
  }
  const winner = outcome === "win" ? "player" : "opponent";
  const runnerUp = outcome === "win" ? "opponent" : "player";
  return [
    { contestant: winner, placement: 1 },
    { contestant: runnerUp, placement: 2 },
  ];
}
