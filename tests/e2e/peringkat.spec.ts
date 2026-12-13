import type { Page } from "@playwright/test";
import { getBadgeTier } from "@/lib/achievement/badges";
import { LEADERBOARD_SIZE } from "@/lib/leaderboard";
import { UI_TEXT } from "@/lib/ui-text";
import {
  expect,
  setTargetLanguageXp,
  test,
  type TestAccount,
} from "./accounts";
import {
  createRankedAccount,
  TOP_XP,
  uniqueNickname,
  type RankedAccount,
} from "./leaderboard-helpers";

const text = UI_TEXT.leaderboard;
const DAY_MS = 24 * 60 * 60 * 1000;

// Papan Peringkat bersifat global: tes berjalan berurutan dan hanya memeriksa urutan relatif Akun tesnya sendiri.
test.describe.configure({ mode: "serial" });

let champion: RankedAccount;
let earlyTie: RankedAccount;
let lateTie: RankedAccount;

test.beforeAll(async () => {
  [champion, earlyTie, lateTie] = await Promise.all([
    createRankedAccount({
      nickname: uniqueNickname("Juara"),
      regency: "Kota Bandung",
      province: "Jawa Barat",
      xp: { su: TOP_XP + 300 },
    }),
    createRankedAccount({
      nickname: uniqueNickname("Duluan"),
      province: "Jawa Tengah",
      xp: { jv: TOP_XP + 100 },
      reachedAt: new Date(Date.now() - 2 * DAY_MS),
    }),
    createRankedAccount({
      nickname: uniqueNickname("Belakangan"),
      xp: { jv: TOP_XP + 100 },
    }),
  ]);
});

function leaderboardItems(page: Page) {
  return page.locator("main ol > li");
}

async function rankIndexOf(page: Page, nickname: string) {
  const texts = await leaderboardItems(page).allTextContents();
  return texts.findIndex((content) => content.includes(nickname));
}

function itemOf(page: Page, nickname: string) {
  return leaderboardItems(page).filter({ hasText: nickname });
}

test("ranks by total XP, and equal XP by who reached it first", async ({
  page,
}) => {
  await page.goto("/peringkat");
  await expect(itemOf(page, lateTie.nickname)).toBeVisible();

  const championIndex = await rankIndexOf(page, champion.nickname);
  const earlyIndex = await rankIndexOf(page, earlyTie.nickname);
  const lateIndex = await rankIndexOf(page, lateTie.nickname);
  expect(championIndex).toBeLessThan(earlyIndex);
  expect(earlyIndex).toBeLessThan(lateIndex);
});

test("shows nickname, region, Lencana, and XP on each entry", async ({
  page,
}) => {
  await page.goto("/peringkat");
  const championItem = itemOf(page, champion.nickname);
  const topBadge = getBadgeTier(TOP_XP);
  await expect(championItem).toContainText("Kota Bandung");
  await expect(championItem).toContainText(
    UI_TEXT.achievement.badgeNames[topBadge?.id ?? "pusaka"],
  );
  await expect(championItem).toContainText(String(TOP_XP + 300));
  await expect(itemOf(page, earlyTie.nickname)).toContainText("Jawa Tengah");
  await expect(itemOf(page, lateTie.nickname)).toContainText("—");
});

test("filters by language through the URL and falls back to all", async ({
  page,
}) => {
  await page.goto("/peringkat");
  const scopes = page.getByRole("navigation", { name: text.scopesLabel });
  await scopes.getByRole("link", { name: text.scopes.jv }).click();
  await expect(page).toHaveURL(/\/peringkat\?bahasa=jv$/);
  await expect(
    scopes.getByRole("link", { name: text.scopes.jv }),
  ).toHaveAttribute("aria-current", "page");
  await expect(itemOf(page, earlyTie.nickname)).toBeVisible();
  await expect(itemOf(page, champion.nickname)).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/peringkat$/);
  await expect(itemOf(page, champion.nickname)).toBeVisible();

  await page.goto("/peringkat?bahasa=bali");
  await expect(
    scopes.getByRole("link", { name: text.scopes.all }),
  ).toHaveAttribute("aria-current", "page");
});

test("opens from the fourth navigation item", async ({ page }) => {
  await page.goto("/belajar");
  const nav = page.getByRole("navigation", { name: UI_TEXT.nav.label });
  await nav.getByRole("link", { name: UI_TEXT.nav.leaderboard }).click();
  await expect(page).toHaveURL(/\/peringkat$/);
  await expect(
    nav.getByRole("link", { name: UI_TEXT.nav.leaderboard }),
  ).toHaveAttribute("aria-current", "page");
});

test("sends signed-out visitors to sign in", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL,
    storageState: { cookies: [], origins: [] },
  });
  const page = await context.newPage();
  await page.goto("/peringkat");
  await expect(page).toHaveURL(/\/masuk$/);
  await context.close();
});

// Satu tes dengan akun sendiri yang melewati tiap keadaan, karena setiap akun baru berarti satu kali masuk ke Supabase yang dibatasi lajunya.
test.describe("the signed-in learner's own standing", () => {
  test.use({ freshAccount: true });

  async function setOnlyXp(account: TestAccount, suXp: number) {
    await setTargetLanguageXp(account, "jv", 0);
    await setTargetLanguageXp(account, "su", suXp);
  }

  test("invites without XP, shows a Kamu row outside the top 10, and marks the podium", async ({
    page,
    learnerAccount,
  }) => {
    await setOnlyXp(learnerAccount, 0);
    await page.goto("/peringkat");
    await expect(page.getByText(text.firstXpPrompt)).toBeVisible();

    // Panduan Nusa terbuka otomatis untuk Akun ber-XP 0, jadi kartunya hanya dibaca di sini dan diklik setelah ada XP.
    await page.goto("/belajar");
    const card = page.getByRole("link", { name: new RegExp(text.cardTitle) });
    await expect(card).toContainText(text.firstXpPrompt);

    // Pastikan minimal 10 Akun berada di atas pelajar ini, berapa pun isi database bersama.
    await Promise.all(
      Array.from({ length: LEADERBOARD_SIZE }, () =>
        createRankedAccount({
          nickname: uniqueNickname("Rajin"),
          xp: { su: 50 },
        }),
      ),
    );
    await setOnlyXp(learnerAccount, 1);
    await page.goto("/belajar");
    await expect(card).toContainText("1 XP");
    await card.click();
    await expect(page).toHaveURL(/\/peringkat$/);
    const standing = page.getByRole("region", { name: text.viewerHeading });
    await expect(standing).toContainText(text.you);
    await expect(standing).toContainText(text.noBadge);

    await setOnlyXp(learnerAccount, TOP_XP + 900);
    await page.reload();
    const podium = page.getByRole("list", { name: text.podiumLabel });
    await expect(podium.getByText(text.you)).toBeVisible();
    await expect(standing).toHaveCount(0);
  });
});
