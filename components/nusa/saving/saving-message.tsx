import { StatusLayout } from "@/components/shell/status-message";
import { Button } from "@/components/ui/button";
import type { LanguageCode } from "@/lib/languages";
import type {
  SavingActivity,
  SavingStatus,
} from "@/lib/saving-scene/scene-script";
import { NusaSavingAnimation } from "./nusa-saving-animation";

type SavingText = {
  saving: string;
  savingBody: string;
  saveFailedTitle: string;
  saveFailedBody: string;
  retry: string;
};

type SavingMessageProps = {
  activity: SavingActivity;
  status: SavingStatus;
  languageCode: LanguageCode;
  text: SavingText;
  onRetry: () => void;
};

/** Layar saat hasil belajar sedang disimpan atau gagal disimpan. */
export function SavingMessage({
  activity,
  status,
  languageCode,
  text,
  onRetry,
}: SavingMessageProps) {
  const isFailed = status === "error";
  return (
    <StatusLayout
      isCentered
      mascot={
        <NusaSavingAnimation
          activity={activity}
          status={status}
          languageCode={languageCode}
          className="w-64 lg:w-72"
        />
      }
      title={isFailed ? text.saveFailedTitle : text.saving}
      description={isFailed ? text.saveFailedBody : text.savingBody}
    >
      {isFailed && <Button onClick={onRetry}>{text.retry}</Button>}
    </StatusLayout>
  );
}
