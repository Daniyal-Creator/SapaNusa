"use client";

import { useState } from "react";
import {
  listHeroGreetings,
  type HeroLanguageCode,
} from "@/lib/landing-greetings";
import { HeroLanguagePins } from "./hero-language-pins";
import { HeroMiniMap, MINI_MAP_VIEWBOX } from "./hero-mini-map";
import { HeroNusa } from "./hero-nusa";
import { HeroStickers } from "./hero-stickers";

const HERO_GREETINGS = listHeroGreetings();
// Tinggi panggung dalam satuan peta: peta di bawah, 70 di atasnya untuk gelembung Nusa.
const STAGE_HEIGHT = MINI_MAP_VIEWBOX.height + 70;

// Sisi kanan hero: peta mini bergaya game dengan Nusa berdiri di gundukan rumput.
// Pin Jawa aktif saat halaman dibuka; memilih pin lain mengganti sapaan di gelembung Nusa.
export function HeroExplorer() {
  const [selectedCode, setSelectedCode] = useState<HeroLanguageCode>(
    HERO_GREETINGS[0].code,
  );
  const greeting =
    HERO_GREETINGS.find((item) => item.code === selectedCode) ??
    HERO_GREETINGS[0];

  return (
    <div
      className="relative -mx-5 w-[calc(100%+2.5rem)] max-w-xl sm:mx-0 sm:w-full lg:-mr-20 lg:max-w-none lg:flex-[1.3]"
      style={{ aspectRatio: `${MINI_MAP_VIEWBOX.width} / ${STAGE_HEIGHT}` }}
    >
      <HeroMiniMap
        selectedCode={selectedCode}
        className="absolute inset-x-0 bottom-0 w-full"
      />
      <HeroStickers />
      <HeroLanguagePins
        greetings={HERO_GREETINGS}
        selectedCode={selectedCode}
        onSelect={setSelectedCode}
        stageHeight={STAGE_HEIGHT}
      />
      <div className="absolute bottom-[7%] left-1/2 z-10 -translate-x-1/2">
        <HeroNusa greeting={greeting} />
      </div>
    </div>
  );
}
