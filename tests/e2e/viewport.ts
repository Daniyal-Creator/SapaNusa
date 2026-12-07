import type { Page } from "@playwright/test";

const DESKTOP_MIN_WIDTH = 1024;

export function isDesktop(page: Page) {
  return (page.viewportSize()?.width ?? 0) >= DESKTOP_MIN_WIDTH;
}
