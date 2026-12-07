import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.catalog;

test("opens and closes the dialog with the keyboard", async ({ page }) => {
  await page.goto("/katalog");

  await page.getByRole("button", { name: text.openModal }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: text.modalTitle });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
