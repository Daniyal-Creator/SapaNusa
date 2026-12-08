import { expect, test } from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import {
  mockSoloNusa,
  REPORT_URL,
  SOLO_NUSA_REPLY,
  SOLO_SENTENCE_WITH_MISTAKE,
  startPairSession,
} from "./roleplay-helpers";

const text = UI_TEXT.roleplay;

test("runs a pair session with goals, corrections, and a warning", async ({
  page,
  learnerAccount,
}) => {
  await startPairSession(page, learnerAccount);
  await expect(page.getByRole("timer")).toHaveText("05:00");
  await expect(
    page.getByRole("button", { name: /laporkan|blokir/i }),
  ).toHaveCount(0);

  await page.clock.fastForward("00:02");
  await expect(page.getByText(text.card.goalsProgress(1, 3))).toBeVisible();
  await expect(page.getByText(text.corrections(2))).toBeVisible();

  await page.clock.fastForward("00:25");
  const warning = page.getByRole("alert").filter({
    hasText: text.warnings.silence.title,
  });
  await expect(warning).toBeVisible();
  await expect(warning).toContainText(text.warnings.count(1, 3));
  await warning.getByRole("button", { name: text.warnings.dismiss }).click();

  // Lewat keyboard: di 360 px lencana dev-tools Next menutupi tombol ini di mode dev.
  await page.getByRole("button", { name: text.controls.micOn }).press("Enter");
  await expect(page.getByLabel(text.micOff).first()).toBeVisible();

  await page.getByRole("button", { name: text.controls.end }).click();
  await page
    .getByRole("dialog", { name: text.endDialog.title })
    .getByRole("button", { name: text.endDialog.confirm })
    .click();
  await expect(page).toHaveURL(REPORT_URL);
});

test("plays the same card with Nusa in solo practice", async ({ page }) => {
  await mockSoloNusa(page);
  await page.goto(`/main/ruang-peran/solo?${LANGUAGE_PARAM}=jv`);
  const input = page.getByLabel(UI_TEXT.tutor.inputLabel);

  await input.fill(SOLO_SENTENCE_WITH_MISTAKE);
  await page.getByRole("button", { name: UI_TEXT.tutor.send }).click();

  await expect(page.getByText(SOLO_NUSA_REPLY)).toBeVisible();
  await expect(page.getByText(text.card.goalsProgress(1, 3))).toBeVisible();
  await expect(page.getByText(text.corrections(1))).toBeVisible();
});

test("ends the session without XP after three warnings", async ({ page }) => {
  await mockSoloNusa(page);
  await page.goto(`/main/ruang-peran/solo?${LANGUAGE_PARAM}=jv`);
  const input = page.getByLabel(UI_TEXT.tutor.inputLabel);
  const send = page.getByRole("button", { name: UI_TEXT.tutor.send });

  for (const word of ["goblok", "bangsat", "kehed"]) {
    await input.fill(word);
    await send.click();
    await expect(input).toHaveValue("");
    await expect(page.getByLabel(UI_TEXT.tutor.inputLabel)).toBeEditable();
  }

  await expect(page.getByText(text.finished.forfeited)).toBeVisible();
  await expect(page).toHaveURL(REPORT_URL);
});
