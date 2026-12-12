import { expect, test, type Page } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";

const google = UI_TEXT.auth.google;
const GOOGLE_SIGN_IN_PAGE = /^https:\/\/accounts\.google\.com\//;
const CALLBACK_PATH = "/masuk/google";

// Halaman Google tidak dimuat: tes cukup membuktikan browser diarahkan ke sana
// dengan alamat kembali ke callback SapaNusa.
async function expectRedirectToGoogle(page: Page, buttonName: string) {
  await page.route(GOOGLE_SIGN_IN_PAGE, (route) => route.abort());
  const googleRequest = page.waitForRequest(GOOGLE_SIGN_IN_PAGE);
  await page.getByRole("button", { name: buttonName }).click();

  const redirectTo = new URL((await googleRequest).url()).searchParams.get(
    "redirect_to",
  );
  expect(redirectTo).toMatch(new RegExp(`${CALLBACK_PATH}$`));
}

test("sends the sign-up Google button to Google", async ({ page }) => {
  await page.goto("/daftar");
  await expectRedirectToGoogle(page, google.action["sign-up"]);
});

test("sends the sign-in Google button to Google", async ({ page }) => {
  await page.goto("/masuk");
  await expectRedirectToGoogle(page, google.action["sign-in"]);
});

test("shows the Google failure message when the callback has no code", async ({
  page,
}) => {
  await page.goto(CALLBACK_PATH);
  await expect(page).toHaveURL(/\/masuk\?galat=google$/);
  await expect(page.getByText(google.failed)).toBeVisible();
});

test("returns quietly to sign in when the user cancels at Google", async ({
  page,
}) => {
  await page.goto(`${CALLBACK_PATH}?error=access_denied`);
  await expect(page).toHaveURL(/\/masuk$/);
  await expect(page.getByText(google.failed)).toHaveCount(0);
});

test("shows the Google failure message when the code cannot be exchanged", async ({
  page,
}) => {
  await page.goto(`${CALLBACK_PATH}?code=kode-palsu`);
  await expect(page).toHaveURL(/\/masuk\?galat=google$/);
  await expect(page.getByText(google.failed)).toBeVisible();
});
