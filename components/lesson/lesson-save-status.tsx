import { StatusMessage } from "@/components/shell/status-message";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson.result;

type LessonSaveStatusProps = {
  isFailed: boolean;
  onRetry: () => void;
};

/** Layar saat hasil Pelajaran sedang disimpan atau gagal disimpan. */
export function LessonSaveStatus({ isFailed, onRetry }: LessonSaveStatusProps) {
  if (isFailed) {
    return (
      <StatusMessage
        mood="think"
        title={text.saveFailedTitle}
        description={text.saveFailedBody}
      >
        <Button onClick={onRetry}>{text.retry}</Button>
      </StatusMessage>
    );
  }
  return (
    <StatusMessage
      mood="think"
      title={text.saving}
      description={text.savingBody}
    />
  );
}
