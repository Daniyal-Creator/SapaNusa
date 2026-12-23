"use client";

import { Check, Lock, Trophy } from "lucide-react";
import { useId, useState } from "react";
import { AchievementEmblem } from "@/components/share/achievement-emblem";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import {
  getAchievementRoadmap,
  type RoadmapItem,
} from "@/lib/achievement/achievement-roadmap";
import { getAchievementKey } from "@/lib/achievement/achievements";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.achievement.roadmap;

type TargetLanguageXp = {
  code: LanguageCode;
  xp: number;
};

type AchievementRoadmapButtonProps = {
  targetLanguages: TargetLanguageXp[];
};

/** Tombol di profil yang membuka pratinjau seluruh lencana dan Level yang bisa diraih. */
export function AchievementRoadmapButton({
  targetLanguages,
}: AchievementRoadmapButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        className="min-h-11 px-4 text-sm"
        onClick={() => setIsOpen(true)}
      >
        <Trophy className="size-4" />
        {text.openButton}
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={text.dialogTitle}
        variant="wide"
      >
        <AchievementRoadmapContent targetLanguages={targetLanguages} />
      </Dialog>
    </>
  );
}

function AchievementRoadmapContent({
  targetLanguages,
}: AchievementRoadmapButtonProps) {
  const [selectedCode, setSelectedCode] = useState(targetLanguages[0]?.code);
  const panelId = useId();
  const selectedLanguage =
    targetLanguages.find(({ code }) => code === selectedCode) ??
    targetLanguages[0];
  if (!selectedLanguage) return null;

  const languageName = LANGUAGE_NAMES[selectedLanguage.code];
  const { badges, levels } = getAchievementRoadmap(selectedLanguage.xp);

  return (
    <div className="flex flex-col gap-4">
      {targetLanguages.length > 1 && (
        <div
          role="tablist"
          aria-label={text.languageTabs}
          className="flex gap-1.5 overflow-x-auto"
        >
          {targetLanguages.map(({ code }) => (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={code === selectedLanguage.code}
              aria-controls={panelId}
              onClick={() => setSelectedCode(code)}
              className="min-h-9 shrink-0 rounded-full border-[1.5px] border-border-deco bg-page px-3 text-xs font-bold text-primary transition-colors hover:bg-highlight aria-selected:border-primary aria-selected:bg-primary aria-selected:text-page"
            >
              {LANGUAGE_NAMES[code]}
            </button>
          ))}
        </div>
      )}
      <div
        id={panelId}
        role={targetLanguages.length > 1 ? "tabpanel" : undefined}
        className="scrollbar-minimal flex max-h-[60vh] flex-col gap-5 overflow-y-auto pr-2"
      >
        <RoadmapGroup
          heading={text.badgesHeading}
          items={badges}
          languageName={languageName}
          gridClassName="grid-cols-2 sm:grid-cols-3"
          emblemClassName="w-16"
        />
        <RoadmapGroup
          heading={text.levelsHeading}
          items={levels}
          languageName={languageName}
          gridClassName="grid-cols-3 sm:grid-cols-5"
          emblemClassName="w-12"
        />
      </div>
    </div>
  );
}

type RoadmapGroupProps = {
  heading: string;
  items: RoadmapItem[];
  languageName: string;
  gridClassName: string;
  emblemClassName: string;
};

function RoadmapGroup({
  heading,
  items,
  languageName,
  gridClassName,
  emblemClassName,
}: RoadmapGroupProps) {
  return (
    <section className="flex flex-col gap-2.5">
      <h3 className="text-lg">{heading}</h3>
      <ul className={`grid gap-2 ${gridClassName}`}>
        {items.map((item) => (
          <li key={getAchievementKey(item.achievement)}>
            <RoadmapTile
              item={item}
              languageName={languageName}
              emblemClassName={emblemClassName}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

type RoadmapTileProps = {
  item: RoadmapItem;
  languageName: string;
  emblemClassName: string;
};

function RoadmapTile({
  item,
  languageName,
  emblemClassName,
}: RoadmapTileProps) {
  const { achievement, status } = item;
  const isEarned = status === "earned";
  const { cardTitle } = getAchievementCopy(achievement, languageName);

  return (
    <div
      className={`relative flex h-full flex-col items-center gap-1.5 rounded-2xl border-[1.5px] p-3 text-center ${
        isEarned ? "border-gold bg-highlight" : "border-border-deco bg-surface"
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-2 right-2 flex size-5 items-center justify-center rounded-full ${
          isEarned ? "bg-primary text-page" : "bg-surface-strong text-muted"
        }`}
      >
        {isEarned ? <Check className="size-3" /> : <Lock className="size-3" />}
      </span>
      <AchievementEmblem
        achievement={achievement}
        className={`${emblemClassName} ${isEarned ? "" : "opacity-40 grayscale"}`}
      />
      <p
        className={`font-heading text-sm font-extrabold ${isEarned ? "" : "text-muted"}`}
      >
        {cardTitle}
      </p>
      <p className="text-[11px] text-muted">{getRoadmapStatusLabel(item)}</p>
    </div>
  );
}

function getRoadmapStatusLabel({ status, minXp, xpNeeded }: RoadmapItem) {
  switch (status) {
    case "earned":
      return text.earned;
    case "next":
      return text.remaining(xpNeeded);
    case "locked":
      return text.requirement(minXp);
  }
}
