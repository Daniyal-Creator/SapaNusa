import { expect, test, type Page } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import {
  createDemoTestAccount,
  createGoogleTestAccount,
  createTestAccount,
  type TestAccount,
} from "./accounts";

const auth = UI_TEXT.auth;

async function signIn(page: Page, { email, password }: TestAccount) {
  await page.goto("/masuk");
  await page.getByLabel(auth.email).fill(email);
  await page.getByLabel(auth.password).fill(password);
  await page
    .getByRole("button", { name: auth.signInAction, exact: true })
    .click();
  await expect(page).toHaveURL(/\/belajar$/);
}

test("sends a signed-out visitor from an account page to sign in", async ({
  page,
}) => {
  await page.goto("/profil");
  await expect(page).toHaveURL(/\/masuk$/);
});

test("rejects signing up with an email that is already registered", async ({
  page,
}) => {
  const account = await createTestAccount();
  await page.goto("/daftar");
  await page.getByLabel(auth.nickname).fill("Sekar");
  await page.getByLabel(auth.email).fill(account.email);
  await page.getByLabel(auth.password).fill("rahasia123");
  await page.getByLabel(auth.confirmPassword).fill("rahasia123");
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(page.getByText(auth.emailTaken)).toBeVisible();
});

test("points a Google account back to Google instead of creating a password", async ({
  page,
}) => {
  const account = await createGoogleTestAccount();
  await page.goto("/daftar");
  await page.getByLabel(auth.nickname).fill("Sekar");
  await page.getByLabel(auth.email).fill(account.email);
  await page.getByLabel(auth.password).fill("rahasia123");
  await page.getByLabel(auth.confirmPassword).fill("rahasia123");
  await page.getByRole("button", { name: auth.signUpAction }).click();

  await expect(page.getByText(auth.emailTaken)).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: auth.successScreen["sign-up"].title("Sekar"),
    }),
  ).toHaveCount(0);
});

test("keeps the session in each browser and signs out only this one", async ({
  browser,
}) => {
  const account = await createDemoTestAccount();
  const phone = await browser.newPage();
  const laptop = await browser.newPage();
  await signIn(phone, account);
  await signIn(laptop, account);

  await phone.reload();
  await expect(phone).toHaveURL(/\/belajar$/);
  await phone.goto("/");
  await expect(phone).toHaveURL(/\/belajar$/);

  await phone.goto("/profil");
  await phone
    .getByRole("tab", { name: UI_TEXT.profile.tabs.pengaturan })
    .click();
  await phone.getByRole("button", { name: UI_TEXT.profile.signOut }).click();
  await expect(phone).toHaveURL(/\/$/);
  await expect(
    phone.getByRole("heading", { name: UI_TEXT.landing.title }),
  ).toBeVisible();
  await laptop.goto("/profil");
  await expect(laptop).toHaveURL(/\/profil$/);
});

// Next.js menyimpan halaman yang ditinggalkan; sapaan berhasil masuk tidak boleh ikut muncul lagi.
test("does not greet again when returning to sign in after signing out", async ({
  page,
}) => {
  // Semua perpindahan lewat klik, bukan memuat ulang, supaya halaman Masuk masih tersimpan.
  await signIn(page, await createDemoTestAccount());
  await page
    .getByRole("link", { name: UI_TEXT.nav.profile, exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await page
    .getByRole("tab", { name: UI_TEXT.profile.tabs.pengaturan })
    .click();
  await page
    .getByRole("button", { name: UI_TEXT.profile.signOut })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/$/);

  await page
    .getByRole("link", { name: auth.signInTab, exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/masuk$/);
  await expect(
    page.getByRole("heading", { name: auth.signInTitle }),
  ).toBeVisible();
  await expect(
    page.getByText(auth.successScreen["sign-in"].badge),
  ).toBeHidden();
});

test("sends a new account to onboarding until it is finished", async ({
  page,
}) => {
  const account = await createTestAccount();
  await page.goto("/masuk");
  await page.getByLabel(auth.email).fill(account.email);
  await page.getByLabel(auth.password).fill(account.password);
  await page
    .getByRole("button", { name: auth.signInAction, exact: true })
    .click();

  await expect(page).toHaveURL(/\/onboarding$/);
  await page.goto("/profil");
  await expect(page).toHaveURL(/\/onboarding$/);
});
