import {
  expect,
  openSecondPlayer,
  SECOND_PLAYER_NAME,
  setTargetLanguageLevel,
  test,
} from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { searchUntilExpansionOffer } from "./roleplay-helpers";
import { mockOpponentSearch } from "./service-mocks";

const text = UI_TEXT.matchmaking;
const MATCHMAKING_URL = `/main/ruang-peran?${LANGUAGE_PARAM}=jv`;
// Jauh dari Level akun demo (4) dan lebih lebar dari selisih perluasan (5).
const SEARCH_TEST_BASE_LEVEL = 30;
const SEARCH_TEST_LEVEL_STEP = 10;
const ROOM_URL = /\/main\/ruang-peran\/[A-Z2-9]{6}(\?.*)?$/;

test("offers to widen the search after 30 seconds and keeps looking", async ({
  page,
}) => {
  await mockOpponentSearch(page);
  await page.clock.install();
  await page.goto(MATCHMAKING_URL);
  await expect(
    page.getByRole("checkbox", { name: new RegExp(text.setup.camera) }),
  ).not.toBeChecked();

  const offer = await searchUntilExpansionOffer(page);
  await expect(
    offer.getByRole("link", { name: text.expand.solo }),
  ).toBeVisible();
  await offer.getByRole("button", { name: text.expand.agree }).click();

  await expect(offer).toBeHidden();
  await expect(
    page.getByRole("heading", { name: text.search.title }),
  ).toBeVisible();
  await page.getByRole("button", { name: text.search.cancel }).press("Enter");
  await expect(
    page.getByRole("button", { name: text.setup.search }),
  ).toBeVisible();
});

test.describe("two players searching at the same time", () => {
  test.use({ freshAccount: true });

  test("find each other and meet in the same Room", async ({
    page,
    learnerAccount,
    browser,
    baseURL,
  }, testInfo) => {
    // Level tinggi yang berbeda per proyek dan per pengulangan, agar tidak dipasangkan dengan pemain dari tes lain yang mencari bersamaan.
    const level =
      SEARCH_TEST_BASE_LEVEL +
      (testInfo.project.name === "mobile-360" ? 0 : SEARCH_TEST_LEVEL_STEP) +
      testInfo.repeatEachIndex * 2 * SEARCH_TEST_LEVEL_STEP;
    await setTargetLanguageLevel(learnerAccount, "jv", level);
    const friend = await openSecondPlayer(browser, baseURL, (account) =>
      setTargetLanguageLevel(account, "jv", level),
    );

    await page.goto(MATCHMAKING_URL);
    await friend.goto(MATCHMAKING_URL);
    await page.getByRole("button", { name: text.setup.search }).click();
    await friend.getByRole("button", { name: text.setup.search }).click();

    for (const player of [page, friend]) {
      await expect(player.getByText(text.found.title)).toBeVisible({
        timeout: 15_000,
      });
      await player.getByRole("link", { name: text.found.enterRoom }).click();
      await expect(player).toHaveURL(ROOM_URL);
    }
    expect(new URL(friend.url()).pathname).toBe(new URL(page.url()).pathname);
    await expect(
      page.getByRole("listitem").filter({ hasText: SECOND_PLAYER_NAME }),
    ).toBeVisible();
  });
});

test.describe("a Room made for a friend", () => {
  test.use({ freshAccount: true });

  test("lets both pick a card and shows them the same one", async ({
    page,
    browser,
    baseURL,
  }) => {
    await page.goto(MATCHMAKING_URL);
    await page.getByRole("button", { name: text.setup.createRoom }).click();
    await expect(page).toHaveURL(ROOM_URL);
    const friend = await openSecondPlayer(browser, baseURL);
    await friend.goto(new URL(page.url()).pathname);

    for (const player of [page, friend]) {
      await player
        .getByRole("button", { name: UI_TEXT.room.markReady })
        .click();
    }

    const picks = [page, friend].map((player) => player.getByRole("radio"));
    for (const pick of picks) await expect(pick).toHaveCount(3);
    await picks[0].nth(0).check({ force: true });
    await picks[1].nth(1).check({ force: true });
    for (const player of [page, friend]) {
      await player.getByRole("button", { name: text.cards.choose }).click();
    }

    const chosenTitles = await Promise.all(
      [page, friend].map(async (player) => {
        await expect(player.getByText(text.cards.drawn)).toBeVisible();
        return player.getByRole("heading", { level: 2 }).textContent();
      }),
    );
    expect(chosenTitles[0]).toBe(chosenTitles[1]);

    await page.getByRole("button", { name: text.cards.start }).click();
    await expect(page.getByRole("timer")).toBeVisible();
  });
});

test("cancels the search and returns to the setup", async ({ page }) => {
  await mockOpponentSearch(page);
  await page.goto(MATCHMAKING_URL);
  await page.getByRole("button", { name: text.setup.search }).click();
  await page.getByRole("button", { name: text.search.cancel }).press("Enter");
  await expect(
    page.getByRole("button", { name: text.setup.search }),
  ).toBeVisible();
});

test("explains why a language without enough units is locked", async ({
  page,
}) => {
  await page.goto(`/main/ruang-peran?${LANGUAGE_PARAM}=su`);
  await expect(page.getByText(text.setup.locked(2, "Sunda"))).toBeVisible();
  await expect(
    page.getByRole("button", { name: text.setup.search }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "Jawa", exact: true }).click();
  await expect(
    page.getByRole("button", { name: text.setup.search }),
  ).toBeVisible();
});

test("shows the microphone level during the mic test", async ({ page }) => {
  await page.goto(MATCHMAKING_URL);
  await page.getByRole("button", { name: text.setup.micTestStart }).click();
  const meter = page.getByRole("meter", { name: text.setup.micMeter });

  await expect
    .poll(async () => Number(await meter.getAttribute("aria-valuenow")))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: text.setup.micTestStop }).click();
  await expect(meter).toHaveAttribute("aria-valuenow", "0");
});
