import type { Page } from "@playwright/test";
import { expect, openSecondPlayer, SECOND_PLAYER_NAME, test } from "./accounts";
import { UI_TEXT } from "@/lib/ui-text";
import { REPORT_URL, startPairSession } from "./roleplay-helpers";

const report = UI_TEXT.report;
const roleplay = UI_TEXT.roleplay;

async function endSession(page: Page) {
  // Lewat keyboard: di 360 px lencana dev-tools Next bisa menutupi footer di mode dev.
  await page
    .getByRole("button", { name: roleplay.controls.end })
    .press("Enter");
  await page
    .getByRole("dialog", { name: roleplay.endDialog.title })
    .getByRole("button", { name: roleplay.endDialog.confirm })
    .click();
  await expect(page).toHaveURL(REPORT_URL);
}

test("gives each partner a private report and a hidden rating", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  let spokenLine = "";
  const { partnerPage } = await startPairSession(
    page,
    browser,
    baseURL,
    learnerAccount,
    {
      learnerLines: ({ goals }) => {
        spokenLine = goals[0].keyPhrase;
        return [spokenLine];
      },
    },
  );
  await expect(
    page
      .getByRole("region", { name: roleplay.transcriptHeading })
      .getByText(spokenLine),
  ).toBeVisible();
  await endSession(page);

  await expect(page.getByRole("article")).toHaveCount(1);
  await expect(page.getByRole("article")).toContainText(spokenLine);
  for (const label of Object.values(report.subscores)) {
    await expect(page.getByRole("progressbar", { name: label })).toBeVisible();
  }
  await expect(
    page.getByText(report.rating.hidden(SECOND_PLAYER_NAME)),
  ).toBeVisible();
  const submit = page.getByRole("button", { name: report.rating.submit });
  await expect(submit).toBeDisabled();
  await page
    .getByRole("radio", { name: report.rating.star(4) })
    .check({ force: true });
  await expect(page.getByText(report.rating.starHints[4])).toBeVisible();
  await page.getByRole("button", { name: report.rating.tags.patient }).click();
  await submit.click();
  await expect(page.getByText(report.rating.thanks)).toBeVisible();

  // Pasangan tidak membaca kalimat pemain lain maupun penilaian untuknya.
  await endSession(partnerPage);
  await expect(partnerPage.getByRole("article")).toHaveCount(0);
  await expect(partnerPage.getByText(report.rating.thanks)).toHaveCount(0);
  await expect(
    partnerPage.getByRole("button", { name: report.rating.submit }),
  ).toBeDisabled();

  const stranger = await openSecondPlayer(browser, baseURL);
  await stranger.goto(page.url());
  await expect(
    stranger.getByRole("heading", { name: report.notFoundTitle }),
  ).toBeVisible();
});

test("skips the opening animation when reduced motion is requested", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startPairSession(page, browser, baseURL, learnerAccount);
  await endSession(page);

  await expect(
    page.getByRole("heading", { name: report.heading }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page
        .getByRole("main")
        .evaluate((main) => main.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
});
