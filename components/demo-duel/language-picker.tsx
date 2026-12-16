"use client";

import { Dices, Swords } from "lucide-react";
import { OutfitStill } from "@/components/nusa/outfit-still";
import { listOutfitCollection } from "@/lib/landing-outfits";
import {
  findDemoIsland,
  groupDemoLanguages,
  pickRandomLanguage,
  type DemoLanguageGroup,
} from "@/lib/game/demo-language-groups";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import {
  ChallengePreview,
  StartButton,
  type ChallengeChoice,
} from "./challenge-preview";
import { ISLAND_TONES } from "./island-tones";
import { LanguageCard } from "./language-card";

const text = UI_TEXT.demoDuel;

const OUTFIT_BY_LANGUAGE = new Map<string, NusaOutfit>(
  listOutfitCollection().map((item) => [item.code, item.outfit]),
);
const HEADER_OUTFIT: NusaOutfit = "sunda";
const STAT_TONES = ["bg-teal", "bg-cta", "bg-plum"];
// Pulau dengan banyak bahasa memakai satu baris penuh; pulau lain berdampingan supaya layar tetap padat.
const CARDS_PER_HALF_ROW = 3;

function toChallengeChoice(
  language: RegionalLanguage | null,
): ChallengeChoice | null {
  if (!language) return null;
  const island = findDemoIsland(language.code);
  const outfit = OUTFIT_BY_LANGUAGE.get(language.code);
  return island && outfit ? { language, island, outfit } : null;
}

type LanguagePickerProps = {
  languages: RegionalLanguage[];
  selectedLanguage: RegionalLanguage | null;
  onSelect: (language: RegionalLanguage) => void;
  onStart: () => void;
};

export function LanguagePicker({
  languages,
  selectedLanguage,
  onSelect,
  onStart,
}: LanguagePickerProps) {
  const choice = toChallengeChoice(selectedLanguage);
  const shuffle = () =>
    onSelect(
      pickRandomLanguage(
        languages,
        selectedLanguage?.code ?? null,
        Math.random,
      ),
    );

  return (
    <section className="flex flex-col gap-5 pb-24 lg:pb-0">
      <PickerHeader onShuffle={shuffle} />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div
          role="group"
          aria-label={text.languagesLabel}
          className="grid gap-x-5 gap-y-4 sm:grid-cols-2"
        >
          {groupDemoLanguages(languages).map((group) => (
            <IslandGroup
              key={group.island}
              group={group}
              selectedCode={selectedLanguage?.code ?? null}
              onSelect={onSelect}
            />
          ))}
        </div>
        <div className="hidden lg:block">
          <ChallengePreview choice={choice} onStart={onStart} />
        </div>
      </div>

      <MobileStartBar choice={choice} onStart={onStart} />
    </section>
  );
}

function PickerHeader({ onShuffle }: { onShuffle: () => void }) {
  return (
    <header className="relative overflow-hidden rounded-3xl border-[3px] border-heading bg-ribbon bg-[repeating-linear-gradient(135deg,transparent_0_18px,rgb(255_255_255/0.05)_18px_36px)] px-5 py-5 text-page shadow-button md:px-8 md:py-7">
      <OutfitStill
        outfit={HEADER_OUTFIT}
        sizes="160px"
        className="pointer-events-none absolute -right-3 -bottom-10 w-28 rotate-6 opacity-90 md:right-6 md:w-40"
      />
      <div className="relative flex max-w-xl flex-col gap-3 pr-20 md:pr-0">
        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-gold px-3 py-1 text-xs font-extrabold tracking-wider text-heading uppercase">
          <Swords aria-hidden className="size-3.5" />
          {text.pickKicker}
        </span>
        <h1 className="text-3xl leading-tight text-gold md:text-5xl">
          {text.pickHeading}
        </h1>
        <p className="text-sm leading-relaxed text-surface md:text-base">
          {text.pickIntro}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {text.pickStats.map((stat, index) => (
            <span
              key={stat}
              className={`rounded-full px-3 py-1 text-xs font-bold text-page ${STAT_TONES[index % STAT_TONES.length]}`}
            >
              {stat}
            </span>
          ))}
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-gold bg-page px-4 text-sm font-extrabold text-heading transition hover:bg-gold motion-safe:active:translate-y-0.5"
          >
            <Dices aria-hidden className="size-4" />
            {text.shuffle}
          </button>
        </div>
      </div>
    </header>
  );
}

type IslandGroupProps = {
  group: DemoLanguageGroup;
  selectedCode: string | null;
  onSelect: (language: RegionalLanguage) => void;
};

function IslandGroup({ group, selectedCode, onSelect }: IslandGroupProps) {
  const tone = ISLAND_TONES[group.island];
  const headingId = `pulau-${group.island}`;
  const isWide = group.languages.length > CARDS_PER_HALF_ROW;

  return (
    <section
      aria-labelledby={headingId}
      className={`flex flex-col gap-2.5 ${isWide ? "sm:col-span-2" : ""}`}
    >
      <h2 id={headingId} className="flex items-center gap-2.5 font-sans">
        <span
          className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wider uppercase ${tone.solid}`}
        >
          {text.islands[group.island]}
        </span>
        <span aria-hidden className={`h-1 flex-1 rounded-full ${tone.soft}`} />
        <span className="text-xs font-bold text-muted">
          {text.islandCount(group.languages.length)}
        </span>
      </h2>
      <div
        className={`grid grid-cols-3 gap-2.5 ${isWide ? "sm:grid-cols-6" : ""}`}
      >
        {group.languages.map((language) => {
          const outfit = OUTFIT_BY_LANGUAGE.get(language.code);
          if (!outfit) return null;
          return (
            <LanguageCard
              key={language.code}
              language={language}
              island={group.island}
              outfit={outfit}
              isSelected={language.code === selectedCode}
              onSelect={() => onSelect(language)}
            />
          );
        })}
      </div>
    </section>
  );
}

type MobileStartBarProps = {
  choice: ChallengeChoice | null;
  onStart: () => void;
};

// Di HP panel arena diganti bar bawah, jadi tombol mulai selalu terjangkau jempol.
function MobileStartBar({ choice, onStart }: MobileStartBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t-[3px] border-heading bg-page/95 px-4 py-3 backdrop-blur-sm lg:hidden">
      <div className="mx-auto flex max-w-lesson items-center gap-3">
        {choice && (
          <OutfitStill
            outfit={choice.outfit}
            sizes="48px"
            className="w-11 shrink-0"
          />
        )}
        <StartButton choice={choice} onStart={onStart} className="flex-1" />
      </div>
    </div>
  );
}
