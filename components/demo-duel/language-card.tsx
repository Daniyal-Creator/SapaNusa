import { Check, Star } from "lucide-react";
import { OutfitStill } from "@/components/nusa/outfit-still";
import type { DemoIsland } from "@/lib/game/demo-language-groups";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { ISLAND_TONES } from "./island-tones";

const text = UI_TEXT.demoDuel;

type LanguageCardProps = {
  language: RegionalLanguage;
  island: DemoIsland;
  outfit: NusaOutfit;
  isSelected: boolean;
  onSelect: () => void;
};

// Kartu "pilih jagoan": Nusa berbaju adat daerah itu, di atas warna pulaunya.
export function LanguageCard({
  language,
  island,
  outfit,
  isSelected,
  onSelect,
}: LanguageCardProps) {
  const tone = ISLAND_TONES[island];
  const isFull = language.mode === "full";
  const label = isFull
    ? `${language.name}, ${text.fullBadgeLabel}`
    : language.name;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={label}
      onClick={onSelect}
      className={`group relative flex flex-col items-center overflow-hidden rounded-2xl border-[3px] bg-card px-1 pb-2 transition duration-150 ease-out motion-safe:hover:-translate-y-1 ${
        isSelected
          ? `${tone.border} shadow-button motion-safe:-translate-y-1`
          : "border-border-deco shadow-card"
      }`}
    >
      <span
        aria-hidden
        className={`absolute inset-x-0 top-0 h-3/5 bg-[radial-gradient(circle,rgb(255_255_255/0.55)_1.5px,transparent_1.5px)] bg-size-[10px_10px] ${tone.soft}`}
      />
      {isFull && (
        <span
          aria-hidden
          className="absolute top-1 left-1 z-10 inline-flex items-center gap-0.5 rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-extrabold text-heading"
        >
          <Star className="size-2.5 fill-current" />
          {text.fullBadge}
        </span>
      )}
      {isSelected && (
        <span
          aria-hidden
          className={`absolute top-1 right-1 z-10 grid size-6 place-items-center rounded-full ${tone.solid}`}
        >
          <Check className="size-4" strokeWidth={3} />
        </span>
      )}
      <OutfitStill
        outfit={outfit}
        sizes="80px"
        className={`relative mt-3 w-16 transition duration-200 sm:w-18 ${
          isSelected
            ? "motion-safe:scale-110"
            : "motion-safe:group-hover:scale-105"
        }`}
      />
      <span className="relative mt-1 font-heading text-base leading-none font-extrabold text-heading">
        {language.name}
      </span>
    </button>
  );
}
