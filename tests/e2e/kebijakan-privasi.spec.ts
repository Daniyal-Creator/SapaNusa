import { expect, test } from "@playwright/test";
import { SECTION_DURATION_MS } from "@/lib/privacy-narration";
import { UI_TEXT } from "@/lib/ui-text";

const { narrator, sections } = UI_TEXT.privacy;
const [firstSection, secondSection] = sections;
const lastSection = sections[sections.length - 1];

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto("/kebijakan-privasi");
  await expect(
    page.getByRole("heading", { name: firstSection.heading }),
  ).toBeVisible();
});

test("Nusa lanjut sendiri setelah 20 detik dan berhenti saat dijeda", async ({
  page,
}) => {
  const secondHeading = page.getByRole("heading", {
    name: secondSection.heading,
  });

  await page.getByRole("button", { name: narrator.pause }).click();
  await page.clock.runFor(SECTION_DURATION_MS * 2);
  await expect(secondHeading).toBeHidden();

  await page.getByRole("button", { name: narrator.resume }).click();
  await page.clock.runFor(SECTION_DURATION_MS);
  await expect(secondHeading).toBeVisible();
});

test("tombol Lanjutkan membawa sampai bagian terakhir lalu bisa diulang", async ({
  page,
}) => {
  for (let step = 1; step < sections.length; step += 1) {
    await page
      .getByRole("button", { name: narrator.next, exact: true })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: lastSection.heading }),
  ).toBeVisible();

  await page.getByRole("button", { name: narrator.restart }).click();
  await expect(
    page.getByRole("heading", { name: firstSection.heading }),
  ).toBeVisible();
});

test("semua bagian bisa dibaca sekaligus", async ({ page }) => {
  await page.getByRole("button", { name: narrator.readAll }).click();

  for (const { heading } of sections) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});
