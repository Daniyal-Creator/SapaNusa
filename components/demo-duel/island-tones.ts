import type { DemoIsland } from "@/lib/game/demo-language-groups";

type IslandTone = {
  /** Label pulau dan lencana "dipilih". */
  solid: string;
  /** Latar kartu di belakang Nusa. */
  soft: string;
  /** Garis kartu saat dipilih. */
  border: string;
};

// Satu warna tema per pulau, supaya 20 kartu tidak seragam tapi tetap satu palet dengan situs.
export const ISLAND_TONES: Record<DemoIsland, IslandTone> = {
  sumatera: {
    solid: "bg-teal text-page",
    soft: "bg-teal/15",
    border: "border-teal",
  },
  jawa: {
    solid: "bg-accent-brown text-page",
    soft: "bg-gold/30",
    border: "border-accent-brown",
  },
  "bali-nusa-tenggara": {
    solid: "bg-cta text-page",
    soft: "bg-cta/15",
    border: "border-cta",
  },
  kalimantan: {
    solid: "bg-success text-page",
    soft: "bg-paddy/30",
    border: "border-success",
  },
  sulawesi: {
    solid: "bg-plum text-page",
    soft: "bg-plum/15",
    border: "border-plum",
  },
  "maluku-papua": {
    solid: "bg-danger text-page",
    soft: "bg-danger/15",
    border: "border-danger",
  },
};
