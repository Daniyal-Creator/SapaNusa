"use client";

import { useState } from "react";
import { NUSA_OUTFITS, type NusaOutfit } from "@/components/nusa/rigs";
import {
  REGIONAL_LANGUAGES,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { DemoMatch } from "./demo-match";
import { LanguagePicker } from "./language-picker";

// Nusa baru punya baju adat Jawa dan Sunda; bahasa lain memakai baju Jawa.
const FALLBACK_OUTFIT: NusaOutfit = "jv";

function getNusaOutfit(language: RegionalLanguage): NusaOutfit {
  return (
    NUSA_OUTFITS.find((outfit) => outfit === language.code) ?? FALLBACK_OUTFIT
  );
}

type DemoDuelProps = {
  initialLanguage: RegionalLanguage | null;
};

export function DemoDuel({ initialLanguage }: DemoDuelProps) {
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [isPlaying, setIsPlaying] = useState(false);
  // Angka ini menjadi key pertandingan, jadi "Main lagi" membuat soal dan skor baru.
  const [matchNumber, setMatchNumber] = useState(0);

  function startMatch() {
    setMatchNumber((number) => number + 1);
    setIsPlaying(true);
  }

  if (isPlaying && selectedLanguage) {
    return (
      <div className="mx-auto w-full max-w-lesson">
        <DemoMatch
          key={matchNumber}
          language={selectedLanguage}
          nusaOutfit={getNusaOutfit(selectedLanguage)}
          onPlayAgain={startMatch}
          onChangeLanguage={() => setIsPlaying(false)}
        />
      </div>
    );
  }

  return (
    <LanguagePicker
      languages={REGIONAL_LANGUAGES}
      selectedLanguage={selectedLanguage}
      onSelect={setSelectedLanguage}
      onStart={startMatch}
    />
  );
}
