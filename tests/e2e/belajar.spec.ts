import { expect, test } from "./accounts";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LESSON_XP_REWARD } from "@/lib/xp";

const text = UI_TEXT.learn;

test("opens the next lesson with its XP reward", async ({ page }) => {
  await page.goto("/belajar");

  await page
    .getByRole("button", { name: new RegExp(text.lessonStatus.current) })
    .click();
  const details = page.getByRole("dialog");
  await expect(
    details.getByText(UI_TEXT.xpReward(LESSON_XP_REWARD)),
  ).toBeVisible();
  await expect(
    details.getByRole("link", { name: text.startLesson }),
  ).toBeVisible();
});

test("explains why a lesson is locked", async ({ page }) => {
  await page.goto("/belajar");

  await page
    .getByRole("button", { name: new RegExp(text.lessonStatus.locked) })
    .first()
    .click();
  await expect(
    page.getByRole("dialog").getByText(text.lockedLesson),
  ).toBeVisible();
});

test("switches the target language", async ({ page }) => {
  await page.goto("/belajar");
  const switcher = page.getByRole("navigation", {
    name: text.languageSwitcher,
  });

  await switcher.locator("summary").click();
  await switcher.getByRole("link", { name: LANGUAGE_NAMES.jv }).click();
  await expect(page).toHaveURL(/bahasa=jv/);
  await expect(
    switcher.getByRole("link", { name: LANGUAGE_NAMES.jv }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("heading", { name: text.title(LANGUAGE_NAMES.jv) }),
  ).toBeAttached();
});
