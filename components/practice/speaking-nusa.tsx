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
  /** "large" untuk layar perpisahan Mode Cerita, tempat Nusa menjadi pusat perhatian. */
  size?: "normal" | "large";
};

const SIZE_CLASSES = {
  normal: { nusa: "w-36 lg:w-44", shadow: "w-24 lg:w-28", bubble: "" },
  large: {
    nusa: "w-60 sm:w-72 lg:w-[22rem]",
    shadow: "w-40 sm:w-48 lg:w-60",
    bubble: "max-w-lg",
  },
} as const;

// Nusa dengan balon kata di atasnya; ekor balon menunjuk ke Nusa, dan mulutnya mengikuti suara yang sedang diputar.
export function SpeakingNusa({
  languageCode,
  pose,
  lines,
  getVoiceLevel,
  size = "normal",
}: SpeakingNusaProps) {
  const sizeClasses = SIZE_CLASSES[size];
  return (
    <div className="flex w-full flex-col items-center">
      {lines.length > 0 && (
        <div
          className={`relative mb-5 flex w-full flex-col gap-1 rounded-3xl border-2 border-border-deco bg-card px-5 py-4 text-left shadow-card ${sizeClasses.bubble}`}
        >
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
        className={sizeClasses.nusa}
      />
      {/* Bayangan di kaki supaya Nusa terlihat menapak tanah, bukan melayang. */}
      <span
        aria-hidden
        className={`-mt-3 h-3 rounded-[50%] bg-heading/20 sm:h-4 ${sizeClasses.shadow}`}
      />
    </div>
  );
}
