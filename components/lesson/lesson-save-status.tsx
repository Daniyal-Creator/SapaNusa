import { SavingMessage } from "@/components/nusa/saving/saving-message";
import type { LanguageCode } from "@/lib/languages";
import type {
  SavingActivity,
  SavingStatus,
} from "@/lib/saving-scene/scene-script";
import { UI_TEXT } from "@/lib/ui-text";

type LessonSaveStatusProps = {
  activity: SavingActivity;
  status: SavingStatus;
  languageCode: LanguageCode;
  onRetry: () => void;
};

/** Layar saat hasil Pelajaran sedang disimpan atau gagal disimpan. */
export function LessonSaveStatus(props: LessonSaveStatusProps) {
  return <SavingMessage text={UI_TEXT.lesson.result} {...props} />;
}
