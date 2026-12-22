import { expect, test } from "@playwright/test";
import { DEMO_QUESTION_COUNT } from "@/lib/game/demo-questions";
import { DEMO_BOT_DELAY_RANGE_MS, DEMO_REVEAL_MS } from "@/lib/game/demo-duel";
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

// Dengan angka acak tetap 0,5 Nusa selalu menjawab benar di detik ke-5, jadi alurnya bisa diulang persis.
const FIXED_RANDOM = 0.5;
const SIGN_UP_HREF = "/daftar?bahasa=bew";
const NUSA_ANSWER_MS =
  DEMO_BOT_DELAY_RANGE_MS.min +
  FIXED_RANDOM * (DEMO_BOT_DELAY_RANGE_MS.max - DEMO_BOT_DELAY_RANGE_MS.min);

test("visitors play three rounds against Nusa without signing in", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/coba-adu-kosakata?bahasa=bew");

  await expect(
    page.getByRole("button", { name: "Betawi", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  // Diganti setelah halaman siap; bila diganti sejak awal, halaman dev tidak jalan.
  await page.evaluate((value) => {
    Math.random = () => value;
  }, FIXED_RANDOM);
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
    // Soal berikutnya muncul tepat setelah keduanya menjawab, tanpa menunggu 10 detik habis.
    await page.clock.runFor(NUSA_ANSWER_MS + DEMO_REVEAL_MS);
  }

  const finale = page.getByRole("dialog");
  await expect(
    finale.getByRole("heading", {
      name: new RegExp(
        `^(${UI_TEXT.victoryFinale.fullTitle(1)}|${UI_TEXT.victoryFinale.fullTitle(2)})$`,
      ),
    }),
  ).toBeVisible();
  await expect(
    finale.getByRole("list", { name: UI_TEXT.victoryFinale.podiumLabel }),
  ).toBeVisible();
  // Demo cuma sekali main, jadi "Tanding lagi" mengarah ke halaman daftar.
  await expect(
    finale.getByRole("link", { name: text.finale.rematch }),
  ).toHaveAttribute("href", SIGN_UP_HREF);
  await finale
    .getByRole("button", { name: UI_TEXT.victoryFinale.next })
    .click();

  await expect(finale).toBeHidden();
  await expect(
    page.getByRole("heading", { name: text.result.recapHeading }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: text.result.signUp }),
  ).toHaveAttribute("href", SIGN_UP_HREF);
  await expect(
    page.getByRole("link", { name: text.result.playAgain }),
  ).toHaveAttribute("href", SIGN_UP_HREF);
  await expect(page.getByText(text.result.notSaved)).toBeVisible();

  // Selama browser masih terbuka, membuka demo lagi langsung menampilkan ajakan daftar.
  await page.reload();
  await expect(
    page.getByRole("heading", { name: text.locked.heading }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: text.start("Betawi") }),
  ).toHaveCount(0);
});
