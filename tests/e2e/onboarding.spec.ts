import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import { uniqueTestEmail } from "./accounts";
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
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(
    page.getByRole("heading", {
      name: auth.successScreen["sign-up"].title("Sekar"),
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByText(onboarding.stepCounter(1, 3))).toBeVisible();
  // Nusa memandu di samping form dan bereaksi pada setiap pilihan.
  const nusaSpeech = page.getByRole("complementary", { name: mascot.label });
  await expect(nusaSpeech).toContainText(mascot.stepIntros[0]);
  await page.getByRole("button", { name: onboarding.next }).click();
  await expect(page.getByText("Pilih provinsi asalmu.")).toBeVisible();
  await expect(nusaSpeech).toContainText(mascot.originMissing);

  await page.getByLabel(onboarding.origin.province).selectOption("Jawa Barat");
  await expect(nusaSpeech).toContainText(mascot.provinceGreetings.su);
  await expect(page.getByLabel(onboarding.origin.regency)).toBeEnabled();
  await page.getByLabel(onboarding.origin.regency).selectOption("Kota Bandung");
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
  await page.getByRole("button", { name: onboarding.spoken.other }).click();
  await page.getByLabel(onboarding.spoken.otherLabel).fill("Sasak");
  await page
    .getByRole("button", { name: onboarding.spoken.otherAdd, exact: true })
    .click();
  await expect(nusaSpeech).toContainText(mascot.languageAdded("Sasak"));
  // Lebih dari tiga bahasa membuat Nusa kagum.
  await page.getByRole("button", { name: "Jawa", exact: true }).click();
  await page.getByRole("button", { name: "Bali", exact: true }).click();
  await expect(nusaSpeech).toContainText(
    mascot.languagesAppreciated(4, "Bali"),
  );
  await expect(page.getByText(onboarding.spoken.knownCount(4))).toBeVisible();
  await expect(
    page.getByRole("group", {
      name: onboarding.spoken.fluencyLabel("Sasak"),
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: onboarding.next }).click();

  await expect(page.getByText(onboarding.stepCounter(3, 3))).toBeVisible();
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
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(page).toHaveURL(/\/onboarding\?bahasa=su$/);
  await page.getByLabel(onboarding.origin.province).selectOption("Bali");
  await page
    .getByLabel(onboarding.origin.regency)
    .selectOption("Kota Denpasar");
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
