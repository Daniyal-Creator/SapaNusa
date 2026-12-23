"use client";

import type { Achievement } from "@/lib/achievement/achievements";
import {
  ACHIEVEMENT_SHARE_URL,
  getShareImageFileName,
} from "@/lib/achievement/share-card";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AchievementShareCard } from "./achievement-share-card";
import { ShareImageDialog } from "./share-image-dialog";

type ShareAchievementDialogProps = {
  open: boolean;
  onClose: () => void;
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
};

export function ShareAchievementDialog({
  open,
  onClose,
  achievement,
  learnerName,
  languageCode,
}: ShareAchievementDialogProps) {
  return (
    <ShareImageDialog
      open={open}
      onClose={onClose}
      title={UI_TEXT.achievement.dialogTitle}
      shareUrl={ACHIEVEMENT_SHARE_URL}
      getFileName={(format) =>
        getShareImageFileName(achievement, languageCode, format)
      }
      renderCard={(format, ref) => (
        <AchievementShareCard
          ref={ref}
          achievement={achievement}
          learnerName={learnerName}
          languageCode={languageCode}
          format={format}
        />
      )}
    />
  );
}
