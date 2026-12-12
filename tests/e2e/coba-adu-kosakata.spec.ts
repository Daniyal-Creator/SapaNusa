import { expect, test } from "@playwright/test";
import { DEMO_QUESTION_COUNT } from "@/lib/game/demo-questions";
import { ROUND_DURATION_MS } from "@/lib/game/duel";
import { DEMO_REVEAL_MS } from "@/lib/game/demo-duel";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel;
const landingText = UI_TEXT.landing.duelShowcase;

test("landing shows the Adu Kosakata teaser and links to the demo", async ({
  page,
}) => {
  await page.goto("/");
  const section = page.locator("#adu-kosakata");

  await expect(
    section.getByRole("heading", { name: landingText.title }),
  ).toBeVisible();
  const video = section.locator("video");
  await video.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      video.evaluate((element: HTMLVideoElement) => element.currentSrc),
    )
    .toContain("/video/adu-kosakata");
  // Putar otomatis hanya diizinkan browser bila video tanpa suara.
  expect(
    await video.evaluate((element: HTMLVideoElement) => element.muted),
  ).toBe(true);
  await section.getByRole("link", { name: landingText.cta }).click();

  await expect(page).toHaveURL(/\/coba-adu-kosakata$/);
  await expect(
    page.getByRole("heading", { name: text.pickHeading }),
  ).toBeVisible();
});

test("visitors play three rounds against Nusa without signing in", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/coba-adu-kosakata?bahasa=bew");

  await expect(
    page.getByRole("button", { name: "Betawi", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: text.start("Betawi") }).click();

  for (let round = 1; round <= DEMO_QUESTION_COUNT; round += 1) {
    await expect(
      page.getByText(text.roundCounter(round, DEMO_QUESTION_COUNT)),
    ).toBeVisible();
    await page
      .getByRole("group", { name: text.options })
      .getByRole("button")
      .first()
      .click();
    await page.clock.runFor(ROUND_DURATION_MS + DEMO_REVEAL_MS);
  }

  await expect(
    page.getByRole("link", { name: text.result.signUp }),
  ).toHaveAttribute("href", "/daftar?bahasa=bew");
  await expect(page.getByText(text.result.notSaved)).toBeVisible();
});
