import type { Page } from "@playwright/test";
import {
  createTestAccount,
  expect,
  insertExpiredRoom,
  openSecondPlayer,
  SECOND_PLAYER_NAME,
  test,
} from "./accounts";
import { ROUND_COUNT } from "@/lib/game/duel";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { isDesktop } from "./viewport";

const play = UI_TEXT.play;
const room = UI_TEXT.room;
const ROOM_URL_PATTERN = /\/main\/adu-kosakata\/([A-Z2-9]{6})$/;
async function createRoom(page: Page) {
  await page.goto(`/main?${LANGUAGE_PARAM}=su`);
  await page.getByRole("button", { name: play.duel.action }).click();
  await expect(page).toHaveURL(ROOM_URL_PATTERN);
  return ROOM_URL_PATTERN.exec(page.url())?.[1] ?? "";
}

test("shows the games side by side on desktop and explains locked ones", async ({
  page,
}) => {
  await page.goto(`/main?${LANGUAGE_PARAM}=su`);
  const duel = page.getByRole("heading", { name: play.duel.title });
  const roleplay = page.getByRole("heading", { name: play.roleplay.title });
  await expect(page.getByText(play.locked(2, "Sunda"))).toBeVisible();

  const duelBox = await duel.boundingBox();
  const roleplayBox = await roleplay.boundingBox();
  if (isDesktop(page)) {
    expect(roleplayBox?.y).toBeCloseTo(duelBox?.y ?? 0, 0);
  } else {
    expect(roleplayBox?.y ?? 0).toBeGreaterThan(duelBox?.y ?? 0);
  }

  await page
    .getByRole("navigation", { name: play.languageSwitcher })
    .getByRole("link", { name: "Jawa" })
    .click();
  await expect(
    page.getByRole("link", { name: play.roleplay.action }),
  ).toBeVisible();
});

test("creates a room and starts a match against the practice bot", async ({
  page,
}) => {
  const code = await createRoom(page);
  await expect(page.getByText(code, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: room.addBot }).click();
  await page.getByRole("button", { name: room.markReady }).click();
  await expect(
    page.getByText(UI_TEXT.duel.roundCounter(1, ROUND_COUNT)),
  ).toBeVisible();
  await expect(
    page.getByRole("region", {
      name: new RegExp(UI_TEXT.duel.practiceBotName),
    }),
  ).toBeVisible();
});

test("starts the match once both players in the lobby are ready", async ({
  page,
  browser,
  baseURL,
}) => {
  const code = await createRoom(page);
  const friend = await openSecondPlayer(browser, baseURL);
  await friend.goto(`/main/adu-kosakata/${code}`);

  await expect(page.getByText(SECOND_PLAYER_NAME)).toBeVisible();
  await friend.getByRole("button", { name: room.markReady }).click();
  await page.getByRole("button", { name: room.markReady }).click();

  for (const player of [page, friend]) {
    await expect(
      player.getByText(UI_TEXT.duel.roundCounter(1, ROUND_COUNT)),
    ).toBeVisible();
  }
});

test("turns a third player away from a full room", async ({
  page,
  browser,
  baseURL,
}) => {
  const code = await createRoom(page);
  const friend = await openSecondPlayer(browser, baseURL);
  await friend.goto(`/main/adu-kosakata/${code}`);
  await expect(friend.getByText(code, { exact: true })).toBeVisible();

  const stranger = await openSecondPlayer(browser, baseURL);
  await stranger.goto(`/main/adu-kosakata/${code}`);
  await expect(stranger.getByText(play.joinErrors.full)).toBeVisible();
});

test("joins a room by code and explains bad codes", async ({ page }) => {
  const code = await createRoom(page);
  await page.goto("/main");
  const input = page.getByLabel(play.join.inputLabel);
  const joinButton = page.getByRole("button", { name: play.join.action });

  await input.fill("ab01");
  await joinButton.click();
  await expect(page.getByText(play.joinErrors.invalid)).toBeVisible();

  await input.fill(await insertExpiredRoom(await createTestAccount()));
  await joinButton.click();
  await expect(page.getByText(play.joinErrors.expired)).toBeVisible();

  await input.fill(code.toLowerCase());
  await joinButton.click();
  await expect(page).toHaveURL(new RegExp(`/main/adu-kosakata/${code}$`));
});
