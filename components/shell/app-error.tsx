"use client";

import { ErrorPageView } from "@/components/shell/error-page-view";
import { UI_TEXT } from "@/lib/ui-text";

export type AppErrorProps = {
  error: unknown;
  retry: () => void;
  inAppShell?: boolean;
};

export function AppError({ retry, inAppShell = false }: AppErrorProps) {
  return (
    <ErrorPageView
      title={UI_TEXT.error.title}
      description={UI_TEXT.error.body}
      bubbles={UI_TEXT.error.bubbles}
      retryLabel={UI_TEXT.error.retry}
      homeLabel={UI_TEXT.error.goHome}
      inAppShell={inAppShell}
      onRetry={retry}
    />
  );
}
