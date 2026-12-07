import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import { isDesktop } from "./viewport";

const SIDEBAR_MAX_X = 256;

test("shows a bottom nav on phones and a sidebar on desktop", async ({
  page,
}) => {
  await page.goto("/belajar");
  const nav = page.getByRole("navigation", { name: UI_TEXT.nav.label });
  const navBox = await nav.boundingBox();
  const viewport = page.viewportSize();
  const logo = page.getByRole("link", { name: UI_TEXT.appName });

  if (isDesktop(page)) {
    await expect(logo).toBeVisible();
    expect(navBox?.x).toBeLessThan(SIDEBAR_MAX_X);
  } else {
    await expect(logo).toBeHidden();
    expect((navBox?.y ?? 0) + (navBox?.height ?? 0)).toBeCloseTo(
      viewport?.height ?? 0,
      0,
    );
  }
});

test("moves between the main tabs", async ({ page }) => {
  await page.goto("/belajar");
  const nav = page.getByRole("navigation", { name: UI_TEXT.nav.label });

  await nav.getByRole("link", { name: UI_TEXT.nav.play }).click();
  await expect(page).toHaveURL(/\/main$/);
  await expect(
    nav.getByRole("link", { name: UI_TEXT.nav.play }),
  ).toHaveAttribute("aria-current", "page");

  await nav.getByRole("link", { name: UI_TEXT.nav.profile }).click();
  await expect(page).toHaveURL(/\/profil$/);

  await nav.getByRole("link", { name: UI_TEXT.nav.learn }).click();
  await expect(page).toHaveURL(/\/belajar$/);
});
