"use client";

import { StatusMessage } from "@/components/shell/status-message";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

type AppErrorProps = {
  error: unknown;
  retry: () => void;
};

export function AppError({ retry }: AppErrorProps) {
  return (
    <StatusMessage
      mood="think"
      title={UI_TEXT.error.title}
      description={UI_TEXT.error.body}
    >
      <Button onClick={retry}>{UI_TEXT.error.retry}</Button>
    </StatusMessage>
  );
}
