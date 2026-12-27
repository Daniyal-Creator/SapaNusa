import type { Browser, Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { makeFriends } from "@/lib/db/friends";
import { profiles } from "@/lib/db/schema";
import { FRIENDS_PATH } from "@/lib/friendship";
import { friendsTabHref } from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";
import {
  clearLessonProgress,
  expect,
  openSecondPlayer,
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

const playerText = UI_TEXT.player;
const friendsText = UI_TEXT.friends;
const inviteText = UI_TEXT.playInvite;

type NamedPlayer = { page: Page; nickname: string };

// Pemain kedua bernama unik dengan XP besar, agar bisa ditemukan di Papan Peringkat.
async function openRankedSecondPlayer(
  browser: Browser,
  baseURL: string | undefined,
  prefix: string,
): Promise<NamedPlayer> {
  const nickname = uniqueNickname(prefix);
  const page = await openSecondPlayer(browser, baseURL, async (account) => {
    await db
      .update(profiles)
      .set({ nickname })
      .where(eq(profiles.id, account.id));
    await setTargetLanguageXp(account, "jv", TOP_XP + 400);
  });
  return { page, nickname };
}

function playerRow(page: Page, nickname: string) {
  return page
    .getByRole("main")
    .getByRole("listitem")
    .filter({
      has: page.getByRole("button", { name: playerText.menuLabel(nickname) }),
    });
}

let rival: RankedAccount;

test.beforeAll(async () => {
  rival = await createRankedAccount({
    nickname: uniqueNickname("Rival"),
    regency: "Kota Malang",
    xp: { jv: TOP_XP + 500 },
  });
});

test("opens a public profile straight from the leaderboard", async ({
  page,
}) => {
  await page.goto("/peringkat");
  await page
    .getByRole("link", { name: playerText.visitProfileOf(rival.nickname) })
    .click();

  await expect(page).toHaveURL(new RegExp(`/profil/${rival.id}$`));
  // Next menyimpan Papan Peringkat yang tersembunyi, jadi pemeriksaan dibatasi pada halaman yang tampil.
  const profile = page.getByRole("main");
  await expect(
    profile.getByRole("heading", { name: rival.nickname }),
  ).toBeVisible();
  await expect(profile.getByText("Kota Malang")).toBeVisible();
  await expect(profile.getByText(rival.email)).toHaveCount(0);
});

test("lists Teman on the own profile and opens their profile", async ({
  page,
  learnerAccount,
}) => {
  const friend = await createRankedAccount({
    nickname: uniqueNickname("Sahabat"),
    xp: { su: 10 },
  });
  await makeFriends(learnerAccount.id, friend.id);

  await page.goto("/profil");
  await page
    .getByRole("main")
    .getByRole("link", { name: playerText.visitProfileOf(friend.nickname) })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`/profil/${friend.id}$`));
});

test("shows a friendly message for an unknown profile", async ({ page }) => {
  await page.goto("/profil/bukan-id");
  await expect(
    page.getByRole("heading", { name: playerText.notFoundTitle }),
  ).toBeVisible();
});

test("sends, accepts, and removes a Teman", async ({
  page,
  browser,
  baseURL,
}) => {
  const friend = await openRankedSecondPlayer(browser, baseURL, "Kawan");
  await friend.page.goto(FRIENDS_PATH);

  await page.goto("/peringkat");
  await page
    .getByRole("button", {
      name: friendsText.quickLabel(friendsText.add, friend.nickname),
    })
    .click();
  await expect(
    page.getByRole("img", {
      name: friendsText.quickLabel(friendsText.requestSent, friend.nickname),
    }),
  ).toBeVisible();

  // Kabar datang lewat channel Akun, tanpa memuat ulang halaman.
  await expect(
    friend.page
      .getByRole("navigation", { name: UI_TEXT.nav.label })
      .getByText(UI_TEXT.nav.unread(1)),
  ).toBeAttached();
  const incoming = friend.page
    .getByRole("main")
    .getByRole("region", { name: friendsText.incomingHeading });
  await incoming.getByRole("button", { name: friendsText.accept }).click();
  await expect(
    friend.page.getByRole("main").getByText(friendsText.isFriend),
  ).toHaveCount(1);

  await page.goto(FRIENDS_PATH);
  const friendRow = playerRow(page, friend.nickname);
  await expect(friendRow.getByText(friendsText.isFriend)).toBeVisible();
  await friendRow.getByRole("button", { name: friendsText.remove }).click();
  await expect(friendRow).toHaveCount(0);

  await friend.page.reload();
  await expect(
    friend.page.getByRole("main").getByText(friendsText.isFriend),
  ).toHaveCount(0);
  await friend.page.context().close();
});

// Pemain kedua yang sudah menjadi Teman Akun tes utama.
async function openFriendOf(
  account: TestAccount,
  browser: Browser,
  baseURL: string | undefined,
  prefix: string,
): Promise<NamedPlayer> {
  const nickname = uniqueNickname(prefix);
  const page = await openSecondPlayer(browser, baseURL, async (friend) => {
    await db
      .update(profiles)
      .set({ nickname })
      .where(eq(profiles.id, friend.id));
    await makeFriends(account.id, friend.id);
  });
  return { page, nickname };
}

test("invites Teman into a Room, and the first to join fills it", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  const joiner = await openFriendOf(learnerAccount, browser, baseURL, "Cepat");
  const latecomer = await openFriendOf(
    learnerAccount,
    browser,
    baseURL,
    "Telat",
  );
  await joiner.page.goto(FRIENDS_PATH);
  await latecomer.page.goto(FRIENDS_PATH);

  await page.goto("/main");
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await expect(page).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);
  const roomUrl = page.url();
  await page.getByRole("button", { name: inviteText.invite }).click();
  await page.getByRole("checkbox", { name: joiner.nickname }).check();
  await page.getByRole("checkbox", { name: latecomer.nickname }).check();
  await page.getByRole("button", { name: inviteText.send }).click();
  await expect(page.getByText(inviteText.sent(2))).toBeVisible();

  const popup = joiner.page.getByRole("dialog", {
    name: inviteText.popupTitle,
  });
  await popup.getByRole("link", { name: inviteText.join }).click();
  await expect(joiner.page).toHaveURL(roomUrl);
  await expect(page.getByText(joiner.nickname)).toBeVisible();

  const latecomerCard = latecomer.page
    .getByRole("main")
    .getByRole("region", { name: friendsText.invitesHeading });
  await expect(latecomerCard.getByText(inviteText.status.full)).toBeVisible();
  await joiner.page.context().close();
  await latecomer.page.context().close();
});

test("leaves and joins a Grup Bahasa", async ({ page }) => {
  await page.goto(friendsTabHref("grup", "jv"));
  const group = page
    .getByRole("main")
    .getByRole("region", { name: friendsText.groupName("Jawa") });
  await group.getByRole("button", { name: friendsText.leaveGroup }).click();
  await expect(group.getByText(friendsText.notMemberHint)).toBeVisible();

  await page.reload();
  await expect(
    group.getByRole("button", { name: friendsText.joinGroup }),
  ).toBeVisible();
  await group.getByRole("button", { name: friendsText.joinGroup }).click();
  await expect(
    group.getByRole("button", { name: friendsText.leaveGroup }),
  ).toBeVisible();
});

async function createDuelRoom(page: Page): Promise<string> {
  await page.goto(`/main?bahasa=jv`);
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await expect(page).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);
  return page.url();
}

async function postToGroup(page: Page) {
  await page.getByRole("button", { name: inviteText.invite }).click();
  await page
    .getByRole("checkbox", { name: friendsText.groupName("Jawa") })
    .check();
  await page.getByRole("button", { name: inviteText.send }).click();
}

test("shares a Kartu Ajakan in a Grup Bahasa, one active card per Akun", async ({
  page,
  browser,
  baseURL,
}) => {
  // Masuk bergantian: masuk bersamaan di server dev sering melewati batas waktu.
  const member = await openRankedSecondPlayer(browser, baseURL, "Anggota");
  const onlooker = await openRankedSecondPlayer(browser, baseURL, "Penonton");
  const groupHref = friendsTabHref("grup", "jv");
  await member.page.goto(groupHref);
  await onlooker.page.goto(groupHref);

  const firstRoomUrl = await createDuelRoom(page);
  await postToGroup(page);
  await expect(
    page.getByText(inviteText.sentToBoard(friendsText.groupName("Jawa"))),
  ).toBeVisible();

  await createDuelRoom(page);
  await postToGroup(page);
  await expect(
    page.getByText(inviteText.refusals["sender-has-active-card"]),
  ).toBeVisible();

  const memberBoard = member.page
    .getByRole("main")
    .getByRole("list", { name: friendsText.groupName("Jawa") });
  await memberBoard
    .getByRole("link", { name: inviteText.join })
    .first()
    .click();
  await expect(member.page).toHaveURL(firstRoomUrl);

  await expect(
    onlooker.page
      .getByRole("main")
      .getByRole("list", { name: friendsText.groupName("Jawa") })
      .getByText(inviteText.status.full)
      .first(),
  ).toBeVisible();
  await member.page.context().close();
  await onlooker.page.context().close();
});

test("creates a Room straight from a Grup Bahasa with Buat Ajakan", async ({
  page,
  browser,
  baseURL,
}) => {
  const groupHref = friendsTabHref("grup", "su");
  const rival = await openRankedSecondPlayer(browser, baseURL, "Lawan");
  await rival.page.goto(groupHref);

  await page.goto(groupHref);
  await page.getByRole("button", { name: inviteText.createOnBoard }).click();
  await page.getByRole("radio", { name: UI_TEXT.play.duel.title }).check();
  await page.getByRole("button", { name: inviteText.create }).click();
  await expect(page).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);
  const roomUrl = page.url();

  await rival.page
    .getByRole("main")
    .getByRole("list", { name: friendsText.groupName("Sunda") })
    .getByRole("link", { name: inviteText.join })
    .first()
    .click();
  await expect(rival.page).toHaveURL(roomUrl);
  await rival.page.context().close();
});

test.describe("an Akun that has not finished a Unit", () => {
  test.use({ freshAccount: true });

  test("sees the Unit requirement instead of a new Room", async ({
    page,
    learnerAccount,
  }) => {
    await clearLessonProgress(learnerAccount);
    await page.goto(friendsTabHref("global"));
    await page.getByRole("button", { name: inviteText.createOnBoard }).click();
    await page.getByRole("button", { name: inviteText.create }).click();
    await expect(
      page.getByRole("dialog").getByText(UI_TEXT.play.locked(1, "Jawa")),
    ).toBeVisible();
  });
});
