"use client";

import { AppError, type AppErrorProps } from "@/components/shell/app-error";

export default function DashboardError(
  props: Omit<AppErrorProps, "inAppShell">,
) {
  return <AppError {...props} inAppShell />;
}
