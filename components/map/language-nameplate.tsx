import { MapPin } from "lucide-react";
import { ScribbleUnderline } from "@/components/landing/hero-doodles";
import { SCRIPT_FONT_CLASSES } from "@/components/ui/script-fonts";
import {
  type DemoIsland,
  findDemoIsland,
} from "@/lib/game/demo-language-groups";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { findRegionalScript } from "@/lib/map/regional-scripts";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.map;

type IslandTone = { chip: string; stroke: string };

// Warna pulau sama dengan kartu bahasa di Adu Kosakata, supaya tiap daerah punya warna yang konsisten.
const ISLAND_TONES: Record<DemoIsland, IslandTone> = {
  sumatera: { chip: "bg-teal text-page", stroke: "stroke-teal" },
  jawa: { chip: "bg-accent-brown text-page", stroke: "stroke-gold" },
  "bali-nusa-tenggara": { chip: "bg-cta text-page", stroke: "stroke-cta" },
  kalimantan: { chip: "bg-success text-page", stroke: "stroke-success" },
  sulawesi: { chip: "bg-plum text-page", stroke: "stroke-plum" },
  "maluku-papua": { chip: "bg-danger text-page", stroke: "stroke-danger" },
};
const FALLBACK_TONE: IslandTone = {
  chip: "bg-primary text-page",
  stroke: "stroke-gold",
};

type LanguageNameplateProps = {
  language: RegionalLanguage;
  /** Tingkat judul sesuai letaknya di halaman; nama aksesibelnya "Bahasa <nama>". */
  headingLevel: "h2" | "h3";
  align?: "center" | "start";
  /** Menampilkan sapaan dalam aksara daerah di bawah nama, bila bahasanya punya aksara di Unicode. */
  showsScript?: boolean;
};

// Papan nama bahasa yang dipilih: nama besar bergaya tulisan tangan dengan coretan warna pulaunya,
// lencana pulau, dan (bila ada) sapaan dalam aksara daerahnya.
export function LanguageNameplate({
  language,
  headingLevel: Heading,
  align = "center",
  showsScript = false,
}: LanguageNameplateProps) {
  const island = findDemoIsland(language.code);
  const tone = island ? ISLAND_TONES[island] : FALLBACK_TONE;
  const script = showsScript ? findRegionalScript(language.code) : null;
  const alignment =
    align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col gap-2 ${alignment}`}>
      <Heading className={`flex flex-col gap-1 ${alignment}`}>
        <span className="font-sans text-xs font-extrabold tracking-[0.2em] text-muted uppercase">
          {text.nameplateKicker}
        </span>{" "}
        <span className="relative inline-block -rotate-2 px-1">
          <span className="relative z-10 font-heading text-4xl leading-none font-extrabold text-heading md:text-5xl">
            {language.name}
          </span>
          <ScribbleUnderline
            strokeClassName={tone.stroke}
            className="absolute -bottom-2.5 -left-1 h-4 w-[110%]"
          />
        </span>
      </Heading>
      <div className={`mt-1 flex flex-wrap items-center gap-2 ${alignment}`}>
        {island && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone.chip}`}
          >
            <MapPin aria-hidden="true" className="size-3" />
            {text.islands[island]}
          </span>
        )}
        {script && (
          <span
            aria-label={script.latin}
            dir={script.direction}
            className={`${SCRIPT_FONT_CLASSES[script.font]} text-lg leading-none text-muted`}
          >
            {script.text}
          </span>
        )}
      </div>
    </div>
  );
}
