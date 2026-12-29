import type { Browser, Page } from "@playwright/test";
import { LEARN_PATH } from "@/lib/auth-paths";
import { FRIENDS_PATH } from "@/lib/friendship";
import { invitePath } from "@/lib/invitation";
import { PROFILE_PATH } from "@/lib/profile-tabs";
import { UI_TEXT } from "@/lib/ui-text";
import {
  createDemoTestAccount,
  createTestAccount,
  expect,
  test,
  type TestAccount,
  uniqueTestEmail,
} from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { chooseRegency } from "./onboarding-helpers";
import { mockSpeech } from "./service-mocks";

const text = UI_TEXT.invitation;
const auth = UI_TEXT.auth;
const onboarding = UI_TEXT.onboarding;
const DEMO_NICKNAME = "Arya";
const FRIEND_NICKNAME = "Sekar";
const UNKNOWN_INVITE_CODE = "ZZZZZZZZ";
// Isi undangan baru tampil setelah adegan Nusa membuka amplop selesai.
const SCENE_TIMEOUT_MS = 15_000;
// Jumlah Teman Undangan dihitung per Akun, jadi tiap tes memakai Pengundang sendiri.
test.use({ freshAccount: true });

const NO_SESSION = { cookies: [], origins: [] };

// Tamu tanpa sesi; konteks baru mewarisi sesi fixture bila storage state tidak dikosongkan.
async function openAsGuest(
  browser: Browser,
  baseURL: string | undefined,
  url: string,
): Promise<Page> {
  const context = await browser.newContext({
    baseURL,
    storageState: NO_SESSION,
  });
  const page = await context.newPage();
  await page.goto(url);
  return page;
}

// Next menyimpan halaman sebelumnya secara tersembunyi, jadi hanya form yang terlihat yang diisi.
function visibleField(page: Page, label: string) {
  return page.getByLabel(label).filter({ visible: true });
}

const FORM_STEP_TIMEOUT_MS = 5000;
const ONBOARDING_URL = /\/onboarding$/;

// Mengisi form Daftar yang sedang terbuka sampai tiba di onboarding. Bagian form yang dialirkan
// belakangan bisa mengosongkan isian pertama, jadi pengisian diulang dengan email yang sama.
async function signUp(guest: Page, nickname: string) {
  const email = uniqueTestEmail();
  await expect(async () => {
    if (ONBOARDING_URL.test(guest.url())) return;
    const step = { timeout: FORM_STEP_TIMEOUT_MS };
    await visibleField(guest, auth.nickname).fill(nickname, step);
    await visibleField(guest, auth.email).fill(email, step);
    await visibleField(guest, auth.password).fill("rahasia123", step);
    await visibleField(guest, auth.confirmPassword).fill("rahasia123", step);
    await guest
      .getByRole("button", { name: auth.signUpAction })
      .filter({ visible: true })
      .click(step);
    await expect(guest).toHaveURL(ONBOARDING_URL, step);
  }).toPass();
}

async function finishOnboarding(guest: Page) {
  await guest.getByLabel(onboarding.origin.province).selectOption("Jawa Barat");
  await chooseRegency(guest, "Kota Bandung");
  await guest.getByRole("button", { name: onboarding.next }).click();
  await expect(guest.getByText(onboarding.stepCounter(2, 3))).toBeVisible();
  await guest.getByRole("button", { name: onboarding.next }).click();
  await mockSpeech(guest, "plays");
  await guest.getByLabel(UI_TEXT.map.chipsLabel).selectOption("su");
  await guest
    .getByRole("button", { name: onboarding.target.choose("Sunda") })
    .click();
  await expect(
    guest.getByRole("heading", { name: onboarding.success.title }),
  ).toBeVisible();
}

async function createDuelRoom(host: Page): Promise<string> {
  await host.goto(`/main?${LANGUAGE_PARAM}=su`);
  await host.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await expect(host).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);
  return new URL(host.url()).pathname;
}

async function signIn(page: Page, account: TestAccount) {
  await page.getByLabel(auth.email).fill(account.email);
  await page.getByLabel(auth.password).fill(account.password);
  await page
    .getByRole("button", { name: auth.signInAction, exact: true })
    .click();
}

async function copyInviteLink(page: Page): Promise<string> {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(PROFILE_PATH);
  await page.getByRole("button", { name: text.copyLink }).click();
  await expect(page.getByText(text.linkCopied)).toBeVisible();
  return page.evaluate(() => navigator.clipboard.readText());
}

test("shows the inviter to a guest who opens the Undangan link", async ({
  page,
  browser,
  baseURL,
}) => {
  const inviteUrl = await copyInviteLink(page);
  expect(inviteUrl).toMatch(/\/undangan\/[A-Z2-9]{8}$/);

  const guest = await openAsGuest(browser, baseURL, inviteUrl);

  await expect(
    guest.getByRole("heading", { name: text.heading(DEMO_NICKNAME) }),
  ).toBeVisible({ timeout: SCENE_TIMEOUT_MS });
  await expect(guest.getByRole("link", { name: text.signUp })).toBeVisible();
  await expect(guest.getByRole("link", { name: text.tryDemo })).toBeVisible();
});

test("sends a signed-in Akun from an Undangan link to the dashboard", async ({
  page,
}) => {
  const inviteUrl = await copyInviteLink(page);

  await page.goto(inviteUrl);

  await expect(page).toHaveURL(/\/belajar$/);
});

test("explains an Undangan code that does not exist", async ({
  browser,
  baseURL,
}) => {
  const guest = await openAsGuest(
    browser,
    baseURL,
    invitePath(UNKNOWN_INVITE_CODE),
  );

  await expect(
    guest.getByRole("heading", { name: text.notFoundTitle }),
  ).toBeVisible({ timeout: SCENE_TIMEOUT_MS });
  await expect(guest.getByRole("link", { name: text.back })).toBeVisible();
});

test("opens the letter straight away when the guest skips the animation", async ({
  page,
  browser,
  baseURL,
}) => {
  const inviteUrl = await copyInviteLink(page);
  const guest = await openAsGuest(browser, baseURL, inviteUrl);

  await guest.getByRole("button", { name: text.skipAnimation }).click();

  await expect(
    guest.getByRole("heading", { name: text.heading(DEMO_NICKNAME) }),
  ).toBeFocused();
});

test("counts a guest who signs up through the Undangan as a Teman Undangan", async ({
  page,
  browser,
  baseURL,
}) => {
  test.slow();
  const inviteUrl = await copyInviteLink(page);
  const guest = await openAsGuest(browser, baseURL, inviteUrl);

  await guest.getByRole("link", { name: text.signUp }).click();
  await signUp(guest, FRIEND_NICKNAME);
  await finishOnboarding(guest);
  await page.reload();

  await expect(page.getByText(text.friendCount(1))).toBeVisible();
  await expect(page.getByText(FRIEND_NICKNAME, { exact: true })).toBeVisible();

  await page.goto(FRIENDS_PATH);
  await expect(
    page
      .getByRole("region", { name: UI_TEXT.friends.friendsHeading(1) })
      .getByRole("button", {
        name: UI_TEXT.player.menuLabel(FRIEND_NICKNAME),
      }),
  ).toBeVisible();
});

test("does not count an existing Akun that signs in through the Undangan", async ({
  page,
  browser,
  baseURL,
}) => {
  const inviteUrl = await copyInviteLink(page);
  const existing = await openAsGuest(browser, baseURL, inviteUrl);
  await existing.getByRole("link", { name: text.signIn }).click();
  await signIn(existing, await createDemoTestAccount());
  await expect(existing).toHaveURL(/\/belajar$/);

  await page.reload();

  await expect(page.getByText(text.friendsEmpty)).toBeVisible();
});

test("brings a new Akun from a Room link to that Room and credits the Room host", async ({
  page,
  browser,
  baseURL,
}) => {
  test.slow();
  const roomPath = await createDuelRoom(page);
  const guest = await openAsGuest(browser, baseURL, roomPath);
  await expect(guest).toHaveURL(/\/masuk$/);

  await guest
    .getByRole("navigation", { name: auth.tabsLabel })
    .getByRole("link", { name: auth.signUpTab })
    .click();
  await signUp(guest, FRIEND_NICKNAME);
  await finishOnboarding(guest);
  await guest.getByRole("link", { name: onboarding.success.joinRoom }).click();

  await expect(guest).toHaveURL(new RegExp(`${roomPath}$`));
  await expect(page.getByText(FRIEND_NICKNAME)).toBeVisible();

  // Pembuat Room menjadi Pengundang teman yang datang lewat Tautan Room.
  await page.goto(PROFILE_PATH);
  await expect(page.getByText(text.friendCount(1))).toBeVisible();
});

test("brings an existing Akun from a Room link back to that Room after signing in", async ({
  page,
  browser,
  baseURL,
}) => {
  const roomPath = await createDuelRoom(page);
  const existing = await openAsGuest(browser, baseURL, roomPath);

  await signIn(existing, await createDemoTestAccount());

  await expect(existing).toHaveURL(new RegExp(`${roomPath}$`));
  await existing.goto(LEARN_PATH);
  await expect(existing).toHaveURL(/\/belajar$/);
});

test("keeps the Room for an existing Akun that still has to finish onboarding", async ({
  page,
  browser,
  baseURL,
}) => {
  test.slow();
  const roomPath = await createDuelRoom(page);
  const unfinished = await openAsGuest(browser, baseURL, roomPath);

  await signIn(unfinished, await createTestAccount());
  await expect(unfinished).toHaveURL(/\/onboarding\?/);
  await finishOnboarding(unfinished);
  await unfinished
    .getByRole("link", { name: onboarding.success.joinRoom })
    .click();

  await expect(unfinished).toHaveURL(new RegExp(`${roomPath}$`));
});
