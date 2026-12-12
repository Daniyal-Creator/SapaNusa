"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Achievement } from "@/lib/achievement/achievements";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { ShareAchievementDialog } from "./share-achievement-dialog";

type ShareAchievementButtonProps = {
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
  label?: string;
};

export function ShareAchievementButton({
  achievement,
  learnerName,
  languageCode,
  label = UI_TEXT.achievement.shareButton,
}: ShareAchievementButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        className="min-h-11 px-4 text-sm"
        onClick={() => setIsOpen(true)}
      >
        <Share2 className="size-4" />
        {label}
      </Button>
      <ShareAchievementDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        achievement={achievement}
        learnerName={learnerName}
        languageCode={languageCode}
      />
    </>
  );
}
