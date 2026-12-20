"use client";

import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import type { LanguageCode } from "@/lib/languages";
import { DEFAULT_OUTFIT, getOutfitForLanguage } from "@/lib/nusa-outfit";
import type { NusaPose } from "@/lib/onboarding-mascot";
import type { SpokenLine } from "@/lib/tutor/tutor-turn";

type SpeakingNusaProps = {
  languageCode: LanguageCode;
  pose: NusaPose;
  lines: SpokenLine[];
  getVoiceLevel: () => number;
};

// Nusa dengan balon kata di atasnya; ekor balon menunjuk ke Nusa, dan mulutnya mengikuti suara yang sedang diputar.
export function SpeakingNusa({
  languageCode,
  pose,
  lines,
  getVoiceLevel,
}: SpeakingNusaProps) {
  return (
    <div className="flex w-full flex-col items-center">
      {lines.length > 0 && (
        <div className="relative mb-5 flex w-full flex-col gap-1 rounded-3xl border-2 border-border-deco bg-card px-5 py-4 text-left shadow-card">
          {lines.map((line, index) => (
            <p
              key={index}
              lang={line.language === "regional" ? languageCode : "id"}
              className={line.isSlow ? "font-bold" : undefined}
            >
              {line.text}
            </p>
          ))}
          <span
            aria-hidden
            className="absolute -bottom-2.5 left-[42%] size-5 rotate-45 border-r-2 border-b-2 border-border-deco bg-card"
          />
        </div>
      )}
      <ExpressiveNusa
        outfit={getOutfitForLanguage(languageCode) ?? DEFAULT_OUTFIT}
        pose={pose}
        getVoiceLevel={getVoiceLevel}
        className="w-36 lg:w-44"
      />
    </div>
  );
}
