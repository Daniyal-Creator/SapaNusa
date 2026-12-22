"use client";

import { useState } from "react";
import { NUSA_OUTFITS, type NusaOutfit } from "@/components/nusa/rigs";
import { rememberDemoPlayed } from "@/lib/demo-duel-lock";
import {
  REGIONAL_LANGUAGES,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import { DemoLocked } from "./demo-locked";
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
  /** true bila demo sudah dimainkan selama browser ini masih terbuka. */
  hasPlayed: boolean;
};

export function DemoDuel({ initialLanguage, hasPlayed }: DemoDuelProps) {
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
  const [isPlaying, setIsPlaying] = useState(false);

  // Ditandai saat mulai, bukan saat selesai, supaya memuat ulang di tengah duel tidak membuka jatah baru.
  function startMatch() {
    rememberDemoPlayed();
    setIsPlaying(true);
  }

  if (isPlaying && selectedLanguage) {
    return (
      <DemoMatch
        language={selectedLanguage}
        nusaOutfit={getNusaOutfit(selectedLanguage)}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-content px-4 pt-6 pb-10">
      {hasPlayed ? (
        <DemoLocked languageCode={selectedLanguage?.code} />
      ) : (
        <LanguagePicker
          languages={REGIONAL_LANGUAGES}
          selectedLanguage={selectedLanguage}
          onSelect={setSelectedLanguage}
          onStart={startMatch}
        />
      )}
    </div>
  );
}
