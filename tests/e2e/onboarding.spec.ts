import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import { uniqueTestEmail } from "./accounts";
import { mockSpeech } from "./service-mocks";

const auth = UI_TEXT.auth;
const onboarding = UI_TEXT.onboarding;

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
  await page.getByRole("button", { name: onboarding.next }).click();
  await expect(page.getByText("Pilih provinsi asalmu.")).toBeVisible();

  await page.getByLabel(onboarding.origin.province).selectOption("Jawa Barat");
  await expect(page.getByLabel(onboarding.origin.regency)).toBeEnabled();
  await page.getByLabel(onboarding.origin.regency).selectOption("Kota Bandung");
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
  await expect(page.getByText("Sugeng rawuh!")).toBeVisible();
  await page
    .getByRole("button", { name: onboarding.target.choose("Jawa") })
    .click();

  await expect(
    page.getByRole("heading", { name: onboarding.success.title }),
  ).toBeVisible();
  await page.getByRole("link", { name: onboarding.success.start }).click();
  await expect(page).toHaveURL(/\/belajar\/jv-unit-1\/jv-unit-1-lesson-1$/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/belajar$/);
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
