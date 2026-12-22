import type { Page } from "@playwright/test";
import { expect, removeTargetLanguage, test } from "./accounts";
import { isDesktop } from "./viewport";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const profile = UI_TEXT.profile;
const dialogText = profile.addLanguageDialog;
const comingSoon = UI_TEXT.onboarding.target.comingSoon;
const learn = UI_TEXT.learn;
// Batas tiap percobaan saat klik diulang sampai halaman ter-hydrate.
const HYDRATION_RETRY_MS = 3_000;

test.describe("a learner who studies only Jawa", () => {
  test.use({ freshAccount: true });

  test.beforeEach(async ({ learnerAccount }) => {
    await removeTargetLanguage(learnerAccount, "su");
  });

  test("adds Sunda from the map on Profil and lands on its lessons", async ({
    page,
  }) => {
    await page.goto("/profil");
    await page.getByRole("button", { name: profile.addLanguage }).click();
    const dialog = page.getByRole("dialog", { name: dialogText.title });
    await expect(dialog).toBeVisible();

    // Batal menutup peta tanpa menyimpan apa pun.
    await dialog.getByRole("button", { name: dialogText.cancel }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: profile.addLanguage }).click();
    // Bahasa yang sudah dipelajari tidak bisa dipilih lagi.
    await dialog.getByLabel(UI_TEXT.map.chipsLabel).selectOption("jv");
    await expect(
      dialog.getByRole("button", { name: dialogText.alreadyLearning }),
    ).toBeDisabled();

    // Bahasa Segera Hadir hanya memunculkan dialog segera hadir.
    await dialog.getByLabel(UI_TEXT.map.chipsLabel).selectOption("btk");
    await dialog
      .getByRole("button", { name: dialogText.choose("Batak") })
      .click();
    const comingSoonDialog = page.getByRole("dialog", {
      name: comingSoon.title,
    });
    await expect(comingSoonDialog).toBeVisible();
    await comingSoonDialog
      .getByRole("button", { name: comingSoon.backToMap })
      .click();
    await expect(comingSoonDialog).toBeHidden();

    // Kembali dari konfirmasi tidak menyimpan.
    await dialog.getByLabel(UI_TEXT.map.chipsLabel).selectOption("su");
    await dialog
      .getByRole("button", { name: dialogText.choose("Sunda") })
      .click();
    await expect(
      dialog.getByText(dialogText.confirmTitle("Sunda")),
    ).toBeVisible();
    await dialog.getByRole("button", { name: dialogText.back }).click();
    await dialog
      .getByRole("button", { name: dialogText.choose("Sunda") })
      .click();

    await dialog.getByRole("button", { name: dialogText.start }).click();
    await expect(page).toHaveURL(/\/belajar\?bahasa=su$/);
    await expect(
      page.getByRole("heading", { name: /Bahasa Sunda/ }).first(),
    ).toBeVisible();

    await page.goto("/profil");
    for (const languageName of [LANGUAGE_NAMES.jv, LANGUAGE_NAMES.su]) {
      await expect(
        page.getByRole("link", { name: new RegExp(`Bahasa ${languageName}`) }),
      ).toBeVisible();
    }
    await expect(page.getByText(profile.allLanguagesAdded)).toBeVisible();
  });
});

test.describe("a learner who switches between Jawa and Sunda", () => {
  test.use({ freshAccount: true });

  test("keeps the Bahasa Aktif after visiting Main and reloading", async ({
    page,
  }) => {
    // Dua bahasa, masing-masing melewati Belajar, Main, dan muat ulang di server dev.
    test.slow();
    await page.goto("/belajar");
    for (const code of ["jv", "su"] as const) {
      await chooseLanguageOnLearn(page, LANGUAGE_NAMES[code]);
      await expect(page).toHaveURL(new RegExp(`bahasa=${code}`));
      await expect(
        page.getByRole("heading", { name: learn.title(LANGUAGE_NAMES[code]) }),
      ).toBeAttached();
      // Bahasa Aktif tersimpan di latar; Main tanpa ?bahasa= harus mengikutinya.
      await expect(async () => {
        await page.goto("/main");
        await expect(
          page.getByRole("link", { name: LANGUAGE_NAMES[code], exact: true }),
        ).toHaveAttribute("aria-current", "page", {
          timeout: HYDRATION_RETRY_MS,
        });
      }).toPass();
      await expect(async () => {
        await page
          .getByRole("navigation", { name: UI_TEXT.nav.label })
          .getByRole("link", { name: UI_TEXT.nav.learn })
          .click();
        await expect(
          page.getByRole("heading", {
            name: learn.title(LANGUAGE_NAMES[code]),
          }),
        ).toBeAttached({ timeout: HYDRATION_RETRY_MS });
      }).toPass();
      await page.reload();
      await expect(
        page.getByRole("heading", { name: learn.title(LANGUAGE_NAMES[code]) }),
      ).toBeAttached();
    }
    // Semua bahasa Materi Lengkap sudah dimiliki, jadi pintasan tambah bahasa tidak muncul.
    await openLanguageMenuOnDesktop(page);
    await expect(
      page.getByRole("button", { name: learn.addLanguage }),
    ).toHaveCount(0);
  });
});

test.describe("a learner who adds a language from Belajar", () => {
  test.use({ freshAccount: true });

  test.beforeEach(async ({ learnerAccount }) => {
    await removeTargetLanguage(learnerAccount, "su");
  });

  test("opens the map from the language picker and makes Sunda the Bahasa Aktif", async ({
    page,
  }) => {
    await page.goto("/belajar");
    const dialog = await openAddLanguageDialogOnLearn(page);
    await dialog.getByLabel(UI_TEXT.map.chipsLabel).selectOption("su");
    await dialog
      .getByRole("button", { name: dialogText.choose("Sunda") })
      .click();
    await dialog.getByRole("button", { name: dialogText.start }).click();
    await expect(page).toHaveURL(/\/belajar\?bahasa=su$/);
    await openLanguageMenuOnDesktop(page);
    const picker = page.getByRole("navigation", {
      name: learn.languageSwitcher,
    });
    for (const languageName of [LANGUAGE_NAMES.jv, LANGUAGE_NAMES.su]) {
      await expect(
        picker.getByRole("link", { name: languageName, exact: true }),
      ).toBeVisible();
    }

    await page.goto("/main");
    await expect(
      page.getByRole("link", { name: LANGUAGE_NAMES.su, exact: true }),
    ).toHaveAttribute("aria-current", "page");
  });
});

async function openLanguageMenuOnDesktop(page: Page) {
  if (!isDesktop(page)) return;
  await page
    .getByRole("navigation", { name: learn.languageSwitcher })
    .locator("summary")
    .click();
}

// Di layar kecil, klik sebelum halaman ter-hydrate bisa hilang (sudah terjadi di main), jadi diulang sampai berpindah.
async function chooseLanguageOnLearn(page: Page, languageName: string) {
  await expect(async () => {
    await openLanguageMenuOnDesktop(page);
    await page
      .getByRole("navigation", { name: learn.languageSwitcher })
      .getByRole("link", { name: languageName, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: learn.title(languageName) }),
    ).toBeAttached({ timeout: HYDRATION_RETRY_MS });
  }).toPass();
}

async function openAddLanguageDialogOnLearn(page: Page) {
  const dialog = page.getByRole("dialog", { name: dialogText.title });
  await expect(async () => {
    await openLanguageMenuOnDesktop(page);
    await page.getByRole("button", { name: learn.addLanguage }).click();
    await expect(dialog).toBeVisible({ timeout: HYDRATION_RETRY_MS });
  }).toPass();
  return dialog;
}
