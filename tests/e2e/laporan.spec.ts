import type { Page } from "@playwright/test";
import { expect, openSecondPlayer, SECOND_PLAYER_NAME, test } from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getRoleplayXp } from "@/lib/xp";
import {
  mockSoloNusa,
  REPORT_URL,
  searchUntilExpansionOffer,
  SOLO_SENTENCE_WITH_MISTAKE,
  startPairSession,
} from "./roleplay-helpers";
import { mockOpponentSearch } from "./service-mocks";

const report = UI_TEXT.report;
const roleplay = UI_TEXT.roleplay;
const tutor = UI_TEXT.tutor;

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

async function say(page: Page, sentence: string) {
  const input = page.getByLabel(tutor.inputLabel);
  await input.fill(sentence);
  await page.getByRole("button", { name: tutor.send }).click();
  await expect(input).toHaveValue("");
  await expect(page.getByRole("button", { name: tutor.send })).toBeDisabled();
  await expect(input).toBeEditable();
}

test("goes from Main through solo practice to the correction report", async ({
  page,
  browser,
  baseURL,
}) => {
  await mockSoloNusa(page);
  await mockOpponentSearch(page);
  await page.clock.install();
  await page.goto(`/main?${LANGUAGE_PARAM}=jv`);
  await page.getByRole("link", { name: UI_TEXT.play.roleplay.action }).click();
  await (
    await searchUntilExpansionOffer(page)
  )
    .getByRole("link", { name: UI_TEXT.matchmaking.expand.solo })
    .click();
  await expect(
    page.getByRole("heading", { name: roleplay.soloTitle }),
  ).toBeVisible();

  await say(page, SOLO_SENTENCE_WITH_MISTAKE);
  await say(page, "Matur nuwun sanget.");
  await endSession(page);

  await expect(
    page.getByRole("heading", { name: report.heading }),
  ).toBeVisible();
  await expect(
    page
      .getByText(UI_TEXT.xpReward(getRoleplayXp("completed")), {
        exact: true,
      })
      .filter({ visible: true }),
  ).toBeVisible();
  await expect(page.getByText(report.corrections(1))).toBeVisible();
  for (const label of Object.values(report.subscores)) {
    await expect(page.getByRole("progressbar", { name: label })).toBeVisible();
  }

  const sentences = page.getByRole("article");
  await expect(sentences).toHaveCount(2);
  await expect(sentences.first()).toContainText(report.mistakeTypes.politeness);
  await expect(sentences.first()).toContainText(
    "Nyuwun sewu, Pak. Kula arep takon.",
  );
  await expect(sentences.nth(1)).toContainText(report.praise);
  await expect(page.getByText(report.rating.submit)).toHaveCount(0);

  await page.getByRole("button", { name: report.save }).press("Enter");
  await expect(
    page.getByRole("link", { name: report.viewInProfile }),
  ).toHaveAttribute("href", "/profil");

  const stranger = await openSecondPlayer(browser, baseURL);
  await stranger.goto(page.url());
  await expect(
    stranger.getByRole("heading", { name: report.notFoundTitle }),
  ).toBeVisible();
});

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
});

test("skips the opening animation when reduced motion is requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mockSoloNusa(page);
  await page.goto(`/main/ruang-peran/solo?${LANGUAGE_PARAM}=jv`);
  await say(page, "Matur nuwun sanget.");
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
