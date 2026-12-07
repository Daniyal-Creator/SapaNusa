import { expect, test } from "@playwright/test";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { searchUntilExpansionOffer } from "./roleplay-helpers";

const text = UI_TEXT.matchmaking;
const MATCHMAKING_URL = `/main/ruang-peran?${LANGUAGE_PARAM}=jv`;

test("searches for a simulated opponent until a card is chosen", async ({
  page,
}) => {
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

  await page.clock.fastForward("00:03");
  await expect(page.getByText(text.found.title)).toBeVisible();
  await page.getByRole("button", { name: text.found.pickCard }).click();

  const cards = page.getByRole("dialog", { name: text.cards.title });
  await expect(cards.getByRole("radio")).toHaveCount(3);
  await cards.getByText("Nyuwun pirsa dalan").click();
  await cards.getByRole("button", { name: text.cards.choose }).click();

  await expect(
    cards.getByText(text.cards.same).or(cards.getByText(text.cards.drawn)),
  ).toBeVisible();
  await expect(
    cards.getByRole("link", { name: text.cards.start }),
  ).toHaveAttribute("href", /^\/main\/ruang-peran\/[A-Z2-9]{6}$/);
});

test("cancels the search and returns to the setup", async ({ page }) => {
  await page.goto(MATCHMAKING_URL);
  await page.getByRole("button", { name: text.setup.search }).click();
  await page.getByRole("button", { name: text.search.cancel }).click();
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
