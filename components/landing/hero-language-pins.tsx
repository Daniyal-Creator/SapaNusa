"use client";

import { MapPin } from "lucide-react";
import type { HeroGreeting, HeroLanguageCode } from "@/lib/landing-greetings";
import { UI_TEXT } from "@/lib/ui-text";
import { MINI_MAP_PIN_POINTS, MINI_MAP_VIEWBOX } from "./hero-mini-map";

type HeroLanguagePinsProps = {
  greetings: readonly HeroGreeting[];
  selectedCode: HeroLanguageCode;
  onSelect: (code: HeroLanguageCode) => void;
  /** Tinggi wadah hero dalam satuan peta: peta menempel di bawah, sisanya ruang untuk gelembung Nusa. */
  stageHeight: number;
};

function toStagePosition(code: HeroLanguageCode, stageHeight: number) {
  const point = MINI_MAP_PIN_POINTS[code];
  const mapTop = stageHeight - MINI_MAP_VIEWBOX.height;
  return {
    left: `${(point.x / MINI_MAP_VIEWBOX.width) * 100}%`,
    top: `${((mapTop + point.y) / stageHeight) * 100}%`,
  };
}

// Pin "Jawa" dan "Sunda" di peta mini. Memilih pin mengganti sapaan dan baju Nusa.
// Tombolnya biasa (Tab, Enter/Spasi) dengan aria-pressed, dan cukup besar untuk disentuh di HP.
export function HeroLanguagePins({
  greetings,
  selectedCode,
  onSelect,
  stageHeight,
}: HeroLanguagePinsProps) {
  return (
    <ul aria-label={UI_TEXT.landing.hero.pinsLabel} className="contents">
      {greetings.map((greeting) => {
        const isSelected = greeting.code === selectedCode;
        return (
          <li
            key={greeting.code}
            className="absolute z-20 -translate-x-1/2 -translate-y-[72%]"
            style={toStagePosition(greeting.code, stageHeight)}
          >
            <button
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(greeting.code)}
              className="group flex cursor-pointer flex-col items-center rounded-2xl p-1 transition duration-150 ease-standard hover:-translate-y-0.5 active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
            >
              <span className="relative grid place-items-center">
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-teal/30 motion-safe:animate-ring"
                  />
                )}
                <MapPin
                  aria-hidden="true"
                  className="relative size-9 fill-gold stroke-primary transition-transform duration-200 group-aria-pressed:scale-115 md:size-11"
                />
              </span>
              <span className="-mt-0.5 rounded-xl border-2 border-border-deco bg-card px-3.5 py-1 font-heading text-base font-extrabold text-heading shadow-card transition-colors group-aria-pressed:border-teal-dark group-aria-pressed:bg-teal group-aria-pressed:text-page group-aria-pressed:shadow-[0_3px_0_var(--color-teal-dark)] md:px-4 md:py-1.5 md:text-xl">
                {greeting.languageName}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
