import type { IslandGroup } from "@/lib/spoken-language-groups";

type IslandTone = {
  /** Kartu bahasa: latar tipis, dan garis tebal saat dipilih. */
  card: string;
  /** Penanda warna di judul kelompok. */
  dot: string;
};

// Satu warna per pulau, diambil dari palet tema supaya kartu bahasa tidak seragam dan mudah dikenali.
export const ISLAND_TONES: Record<IslandGroup, IslandTone> = {
  sumatera: {
    card: "border-teal/25 bg-teal/10 text-teal hover:bg-teal/20 aria-pressed:border-teal aria-pressed:bg-teal/25",
    dot: "bg-teal",
  },
  jawa: {
    card: "border-accent-brown/25 bg-highlight/60 text-accent-brown hover:bg-highlight aria-pressed:border-accent-brown aria-pressed:bg-gold/70",
    dot: "bg-accent-brown",
  },
  kalimantan: {
    card: "border-success/25 bg-paddy/15 text-success hover:bg-paddy/30 aria-pressed:border-success aria-pressed:bg-paddy/40",
    dot: "bg-success",
  },
  sulawesi: {
    card: "border-plum/25 bg-plum/10 text-plum hover:bg-plum/20 aria-pressed:border-plum aria-pressed:bg-plum/25",
    dot: "bg-plum",
  },
  "bali-nusa-tenggara": {
    card: "border-cta/25 bg-cta/10 text-cta-dark hover:bg-cta/20 aria-pressed:border-cta aria-pressed:bg-cta/25",
    dot: "bg-cta",
  },
};
