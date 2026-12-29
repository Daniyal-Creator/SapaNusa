import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import {
  createGoogleTestAccount,
  GOOGLE_GIVEN_NAME,
  uniqueTestEmail,
} from "./accounts";
import { chooseRegency } from "./onboarding-helpers";
import { mockSpeech } from "./service-mocks";

const auth = UI_TEXT.auth;
const onboarding = UI_TEXT.onboarding;
const mascot = onboarding.mascot;

test("signs up, finishes onboarding, and reaches the first lesson", async ({
  page,
}) => {
  await page.goto("/daftar");
  await page.getByRole("button", { name: auth.signUpAction }).click();
  await expect(page.getByText("Kata sandi minimal 8 karakter.")).toBeVisible();

  await page.getByLabel(auth.nickname).fill("Sekar");
  await page.getByLabel(auth.email).fill(uniqueTestEmail());
  await page.getByLabel(auth.password).fill("rahasia123");
  await page.getByLabel(auth.confirmPassword).fill("rahasia123");
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(
    page.getByRole("heading", {
      name: auth.successScreen["sign-up"].title("Sekar"),
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByText(onboarding.stepCounter(1, 3))).toBeVisible();
  // Nama panggilan sudah diisi saat daftar, jadi tidak ditanya lagi.
  await expect(page.getByLabel(onboarding.origin.nickname)).toBeHidden();
  // Nusa memandu di samping form dan bereaksi pada setiap pilihan.
  const nusaSpeech = page.getByRole("complementary", { name: mascot.label });
  await expect(nusaSpeech).toContainText(mascot.stepIntros[0]);
  await page.getByRole("button", { name: onboarding.next }).click();
  await expect(page.getByText("Pilih provinsi asalmu.")).toBeVisible();
  await expect(nusaSpeech).toContainText(mascot.originMissing);

  // Baju Nusa berganti mengikuti provinsi asal.
  const nusaOutfit = nusaSpeech.locator("[data-outfit]");
  await page.getByLabel(onboarding.origin.province).selectOption("DKI Jakarta");
  await expect(nusaOutfit).toHaveAttribute("data-outfit", "betawi");
  await page.getByLabel(onboarding.origin.province).selectOption("Papua");
  await expect(nusaOutfit).toHaveAttribute("data-outfit", "papua");
  await page.getByLabel(onboarding.origin.province).selectOption("Jawa Tengah");
  await expect(nusaOutfit).toHaveAttribute("data-outfit", "jateng");
  await page.getByLabel(onboarding.origin.province).selectOption("Jawa Barat");
  await expect(nusaOutfit).toHaveAttribute("data-outfit", "sunda");
  await expect(nusaSpeech).toContainText(mascot.provinceGreetings.su);
  await expect(page.getByLabel(onboarding.origin.regency)).toBeEnabled();
  await chooseRegency(page, "Kota Bandung");
  await expect(nusaSpeech).toContainText(mascot.regencyPicked("Bandung"));
  await page.getByRole("button", { name: onboarding.next }).click();

  await expect(page.getByText(onboarding.stepCounter(2, 3))).toBeVisible();
  // Bahasa Sunda tercentang otomatis karena asal daerahnya Jawa Barat.
  await expect(
    page.getByRole("button", { name: "Sunda", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("radio", { name: onboarding.spoken.fluency.fluent }),
  ).toBeChecked();
  // Bahasa yang dihapus membuat Nusa sedih; membuka kolom Lainnya membuatnya kaget.
  await page.getByRole("button", { name: "Sunda", exact: true }).click();
  await expect(nusaSpeech).toContainText(mascot.languageRemoved);
  await page.getByRole("button", { name: "Sunda", exact: true }).click();
  await page.getByRole("button", { name: onboarding.spoken.other }).click();
  await expect(nusaSpeech).toContainText(mascot.otherLanguageOpened);
  // Bahasa Lainnya harus bahasa daerah yang benar-benar ada.
  await page.getByLabel(onboarding.spoken.otherLabel).fill("Bahasa Ngasal");
  await page
    .getByRole("button", { name: onboarding.spoken.otherAdd, exact: true })
    .click();
  await expect(page.getByText(onboarding.spoken.otherUnknown)).toBeVisible();
  await page.getByLabel(onboarding.spoken.otherLabel).fill("gayo");
  await page
    .getByRole("button", { name: onboarding.spoken.otherAdd, exact: true })
    .click();
  await expect(nusaSpeech).toContainText(mascot.languageAdded("Gayo"));
  // Lebih dari tiga bahasa membuat Nusa kagum.
  await page.getByRole("button", { name: "Jawa", exact: true }).click();
  await page.getByRole("button", { name: "Bali", exact: true }).click();
  await expect(nusaSpeech).toContainText(
    mascot.languagesAppreciated(4, "Bali"),
  );
  await expect(page.getByText(onboarding.spoken.knownCount(4))).toBeVisible();
  // Tingkat kelancaran dilipat per bahasa; bahasa yang baru ditambah langsung terbuka.
  await expect(
    page.getByRole("group", {
      name: onboarding.spoken.fluencyLabel("Bali"),
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: onboarding.next }).click();

  await expect(page.getByText(onboarding.stepCounter(3, 3))).toBeVisible();
  // Asal daerah ikut dibawa ke peta.
  await expect(
    page.getByRole("button", { name: onboarding.target.showOrigin("Sunda") }),
  ).toBeVisible();
  // Semua provinsi bisa dipilih; bahasa selain Jawa dan Sunda baru diberi tahu saat dipilih.
  await page.getByLabel(UI_TEXT.map.chipsLabel).selectOption("btk");
  await page
    .getByRole("button", { name: onboarding.target.choose("Batak") })
    .click();
  const comingSoon = page.getByRole("dialog", {
    name: onboarding.target.comingSoon.title,
  });
  await expect(comingSoon).toContainText(
    onboarding.target.comingSoon.body(
      onboarding.target.comingSoon.languageLabel("Batak"),
    ),
  );
  await page.keyboard.press("Escape");
  await expect(comingSoon).toBeHidden();
  // Memilih bahasa langsung membacakan sapaannya.
  await mockSpeech(page, "plays");
  await page.getByLabel(UI_TEXT.map.chipsLabel).selectOption("jv");
  // Nusa ikut menyapa dalam bahasa yang dipilih.
  await expect(nusaSpeech).toContainText("Sugeng rawuh!");
  await page
    .getByRole("button", { name: onboarding.target.choose("Jawa") })
    .click();

  await expect(
    page.getByRole("heading", { name: onboarding.success.title }),
  ).toBeVisible();
  // Nusa membacakan ringkasan profil bahasanya.
  await page.getByRole("button", { name: onboarding.profile.listen }).click();
  await expect(
    page.getByRole("button", { name: onboarding.profile.listen }),
  ).toBeEnabled();
  await page.getByRole("link", { name: onboarding.success.start }).click();
  await expect(page).toHaveURL(/\/belajar\/jv-unit-1\/jv-unit-1-lesson-1$/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/belajar$/);
});

test("lets a Google account confirm or change its nickname during onboarding", async ({
  page,
}) => {
  const account = await createGoogleTestAccount();
  await page.goto("/masuk");
  await page.getByLabel(auth.email).fill(account.email);
  await page.getByLabel(auth.password).fill(account.password);
  await page
    .getByRole("button", { name: auth.signInAction, exact: true })
    .click();
  await expect(page).toHaveURL(/\/onboarding$/);

  const nickname = page.getByLabel(onboarding.origin.nickname);
  await expect(nickname).toHaveValue(GOOGLE_GIVEN_NAME);
  await nickname.fill("D");
  await page.getByLabel(onboarding.origin.province).selectOption("Jawa Barat");
  await chooseRegency(page, "Kota Bogor");
  await page.getByRole("button", { name: onboarding.next }).click();
  await expect(page.getByText("Nama panggilan minimal 2 huruf.")).toBeVisible();
  await expect(page.getByText(onboarding.stepCounter(1, 3))).toBeVisible();

  await nickname.fill("Dani");
  await page.getByRole("button", { name: onboarding.next }).click();
  await expect(page.getByText(onboarding.stepCounter(2, 3))).toBeVisible();
  await page.getByRole("button", { name: onboarding.next }).click();
  await mockSpeech(page, "plays");
  // Dari popup Segera hadir, pengguna bisa langsung beralih ke Sunda.
  await page.getByLabel(UI_TEXT.map.chipsLabel).selectOption("min");
  await page
    .getByRole("button", { name: onboarding.target.choose("Minang") })
    .click();
  await page
    .getByRole("button", { name: onboarding.target.comingSoon.pick("Sunda") })
    .click();
  await expect(
    page.getByRole("heading", { name: onboarding.success.title }),
  ).toBeVisible();

  await page.goto("/profil");
  await expect(page.getByText("Dani", { exact: true })).toBeVisible();
});

test("shows a clear error for a wrong password", async ({ page }) => {
  await page.goto("/masuk");
  await page.getByLabel(auth.email).fill("demo@sapanusa.id");
  await page.getByLabel(auth.password).fill("salah123");
  await page
    .getByRole("button", { name: auth.signInAction, exact: true })
    .click();

  await expect(page.getByText(auth.wrongCredentials)).toBeVisible();
  await expect(page.getByLabel(auth.email)).toHaveValue("demo@sapanusa.id");
});

test("keeps the language picked on the landing map through sign-up", async ({
  page,
}) => {
  await page.goto("/daftar?bahasa=su");
  await page.getByLabel(auth.nickname).fill("Asep");
  await page.getByLabel(auth.email).fill(uniqueTestEmail());
  await page.getByLabel(auth.password).fill("rahasia123");
  await page.getByLabel(auth.confirmPassword).fill("rahasia123");
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(page).toHaveURL(/\/onboarding\?bahasa=su$/);
  await page.getByLabel(onboarding.origin.province).selectOption("Bali");
  await chooseRegency(page, "Kota Denpasar");
  await page.getByRole("button", { name: onboarding.next }).click();
  await page.getByRole("button", { name: onboarding.next }).click();

  await expect(
    page.getByRole("button", { name: onboarding.target.choose("Sunda") }),
  ).toBeVisible();
});

test("carries the picked language between Masuk and Daftar", async ({
  page,
}) => {
  await page.goto("/masuk?bahasa=bjn");
  await expect(
    page.getByRole("link", { name: auth.signUpTab }),
  ).toHaveAttribute("href", "/daftar?bahasa=bjn");
});
