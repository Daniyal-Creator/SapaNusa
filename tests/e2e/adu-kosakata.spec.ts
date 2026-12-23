import type { Page } from "@playwright/test";
import {
  clearLessonProgress,
  expect,
  openSecondPlayer,
  resetTargetLanguageXp,
  SECOND_PLAYER_NAME,
  test,
} from "./accounts";
import { VOCABULARY } from "@/lib/db/fixtures";
import { ATTACK_DAMAGE, ROUND_COUNT, type DuelOutcome } from "@/lib/game/duel";
import { MAX_HEALTH } from "@/lib/game/health";
import { DISCONNECT_FORFEIT_MS } from "@/hooks/use-duel-match";
import { getGameTourStorageKey } from "@/lib/game-tour";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getDuelXpReward } from "@/lib/xp";
import { isDesktop } from "./viewport";

const text = UI_TEXT.duel;
const LANGUAGE_CODE = "su";
const PLAY_URL = `/main?${LANGUAGE_PARAM}=${LANGUAGE_CODE}`;
const MATCH_TIMEOUT_MS = 90_000;
// Tiap tes memakai akun sendiri dengan XP nol, agar Bot Latihan selalu Level 1 (menjawab setelah 5 detik) dan tes lain tidak terpengaruh.
test.use({ freshAccount: true });
test.beforeEach(({ learnerAccount }) =>
  resetTargetLanguageXp(learnerAccount, LANGUAGE_CODE),
);

// Ronde di mana pemain terkunci baru selesai saat Bot Latihan menjawab atau waktu habis.
const LOCKED_ROUND_TIMEOUT_MS = 15_000;

// Layar perayaan podium menutup sendiri setelah beberapa detik; tes langsung melewatinya dengan klik.
async function skipCelebration(page: Page, outcome: DuelOutcome) {
  const celebration = page.getByRole("dialog", {
    name: text.celebration.title[outcome],
  });
  await celebration.click();
  await expect(celebration).toBeHidden();
}

function findEntry(promptWord: string) {
  const entry = VOCABULARY[LANGUAGE_CODE].find(
    ({ word, indonesianMeaning }) =>
      word === promptWord || indonesianMeaning === promptWord,
  );
  if (!entry) throw new Error(`Kata "${promptWord}" tidak ada di fixture.`);
  return entry;
}

async function startBotMatch(page: Page) {
  await page.goto(PLAY_URL);
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await page.getByRole("button", { name: UI_TEXT.room.addBot }).click();
  await page.getByRole("button", { name: UI_TEXT.room.markReady }).click();
  await expect(page.getByText(text.roundCounter(1, ROUND_COUNT))).toBeVisible();
}

function optionButtons(page: Page) {
  return page.getByRole("group", { name: text.options }).getByRole("button");
}

async function readCorrectAnswer(page: Page) {
  const prompt = await page.getByRole("heading", { level: 2 }).innerText();
  const promptWord = prompt.match(/“(.+)”/)?.[1];
  if (!promptWord) throw new Error(`Soal tanpa kata: ${prompt}`);

  const entry = findEntry(promptWord);
  const answer =
    entry.word === promptWord ? entry.indonesianMeaning : entry.word;
  return { entry, answer };
}

async function answerRound(page: Page, choice: "correct" | "wrong") {
  const { entry, answer } = await readCorrectAnswer(page);
  const options = optionButtons(page);
  const exactAnswer = new RegExp(`^${answer}$`);

  await (
    choice === "correct"
      ? options.filter({ hasText: exactAnswer })
      : options.filter({ hasNotText: exactAnswer }).first()
  ).click();
  return entry;
}

async function expectFacingLayout(page: Page) {
  const opponent = await page
    .getByRole("region", { name: new RegExp(text.practiceBotName) })
    .boundingBox();
  const player = await page
    .getByRole("region", { name: new RegExp(`^${text.selfName}`) })
    .boundingBox();
  const question = await page.getByRole("heading", { level: 2 }).boundingBox();
  if (!opponent || !player || !question) {
    throw new Error("Panel arena tidak terlihat.");
  }

  if (isDesktop(page)) {
    expect(player.x + player.width).toBeLessThanOrEqual(question.x);
    expect(question.x + question.width).toBeLessThanOrEqual(opponent.x);
  } else {
    expect(opponent.y + opponent.height).toBeLessThanOrEqual(question.y);
    expect(question.y + question.height).toBeLessThanOrEqual(player.y);
  }
}

test("plays a full match against the practice bot", async ({ page }) => {
  test.setTimeout(MATCH_TIMEOUT_MS);
  await startBotMatch(page);
  const playAgain = page.getByRole("button", { name: text.playAgain });
  const celebration = page.getByRole("dialog", {
    name: text.celebration.title.win,
  });

  await expect(
    page.getByRole("navigation", { name: UI_TEXT.nav.label }),
  ).toHaveCount(0);
  await expectFacingLayout(page);

  const missedEntry = await answerRound(page, "wrong");
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.locked,
  );
  await expect(optionButtons(page).first()).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.getByText(text.roundCounter(2, ROUND_COUNT))).toBeVisible({
    timeout: LOCKED_ROUND_TIMEOUT_MS,
  });

  for (let round = 2; round <= ROUND_COUNT; round += 1) {
    await answerRound(page, "correct");
    if (round === 2) {
      await expect(
        page.getByRole("progressbar", {
          name: text.healthLabel(text.practiceBotName),
        }),
      ).toHaveAttribute("aria-valuenow", String(MAX_HEALTH - ATTACK_DAMAGE));
    }
    await expect(
      page.getByText(text.roundCounter(round + 1, ROUND_COUNT)).or(celebration),
    ).toBeVisible();
    if (await celebration.isVisible()) break;
  }

  await skipCelebration(page, "win");
  await expect(
    page.getByRole("heading", { level: 2, name: text.result.title.win }),
  ).toBeVisible();
  // Halaman Main sebelumnya bisa masih tersimpan tersembunyi dengan kartu XP yang sama.
  await expect(
    page
      .getByRole("main")
      .getByText(UI_TEXT.xpReward(getDuelXpReward("win")), { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({
      hasText: `${missedEntry.word} (${missedEntry.indonesianMeaning})`,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: text.backToArena }),
  ).toBeVisible();

  // Main lagi membuat Room baru, sehingga lawannya bisa teman atau Bot Latihan lagi.
  const finishedRoomUrl = page.url();
  await playAgain.click();
  await expect(page).not.toHaveURL(finishedRoomUrl);
  await expect(
    page.getByRole("button", { name: UI_TEXT.room.addBot }),
  ).toBeVisible();
});

// Kedua pemain di Room yang sama dan sudah siap, sampai Ronde pertama tampil di kedua layar.
async function startFriendMatch(page: Page, friend: Page) {
  await page.goto(PLAY_URL);
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await expect(page).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);
  await friend.goto(page.url());
  await expect(page.getByText(SECOND_PLAYER_NAME)).toBeVisible();

  for (const player of [friend, page]) {
    await player.getByRole("button", { name: UI_TEXT.room.markReady }).click();
  }
  for (const player of [page, friend]) {
    await expect(
      player.getByText(text.roundCounter(1, ROUND_COUNT)),
    ).toBeVisible();
  }
}

test("plays a match between two devices decided by the server", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(MATCH_TIMEOUT_MS);
  const friend = await openSecondPlayer(browser, baseURL);
  await startFriendMatch(page, friend);
  const friendHealthOnHost = page.getByRole("progressbar", {
    name: text.healthLabel(SECOND_PLAYER_NAME),
  });

  await answerRound(friend, "wrong");
  await expect(friend.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.locked,
  );
  await answerRound(page, "correct");
  await expect(friendHealthOnHost).toHaveAttribute(
    "aria-valuenow",
    String(MAX_HEALTH - ATTACK_DAMAGE),
  );
  await expect(friend.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.lost("Arya", ATTACK_DAMAGE),
  );

  const finalTitle = page.getByRole("dialog", {
    name: text.celebration.title.win,
  });
  for (let round = 2; round <= ROUND_COUNT; round += 1) {
    await expect(
      page.getByText(text.roundCounter(round, ROUND_COUNT)),
    ).toBeVisible();
    await answerRound(page, "correct");
    await expect(
      page.getByText(text.roundCounter(round + 1, ROUND_COUNT)).or(finalTitle),
    ).toBeVisible();
    if (await finalTitle.isVisible()) break;
  }

  await skipCelebration(page, "win");
  await skipCelebration(friend, "lose");
  await expect(
    page.getByRole("heading", { level: 2, name: text.result.title.win }),
  ).toBeVisible();
  await expect(
    friend.getByRole("heading", { level: 2, name: text.result.title.lose }),
  ).toBeVisible();

  await page
    .getByRole("button", {
      name: UI_TEXT.player.menuLabel(SECOND_PLAYER_NAME),
    })
    .click();
  await page.getByRole("button", { name: UI_TEXT.friends.add }).click();
  await expect(page.getByText(UI_TEXT.friends.requestSent)).toBeVisible();
});

test("lets a friend without a completed Unit join through the Room link", async ({
  page,
  browser,
  baseURL,
}) => {
  const friend = await openSecondPlayer(browser, baseURL, clearLessonProgress);
  await page.goto(PLAY_URL);
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await expect(page).toHaveURL(/\/main\/adu-kosakata\/[A-Z2-9]{6}$/);

  await friend.goto(page.url());

  await expect(
    friend.getByRole("button", { name: UI_TEXT.room.markReady }),
  ).toBeVisible();
  await expect(page.getByText(SECOND_PLAYER_NAME)).toBeVisible();
});

test("gives the win to the player who stays when the other leaves", async ({
  page,
  browser,
  baseURL,
}) => {
  test.setTimeout(MATCH_TIMEOUT_MS);
  const friend = await openSecondPlayer(browser, baseURL);
  await startFriendMatch(page, friend);

  await friend.context().close();
  await expect(
    page.getByRole("dialog", { name: text.celebration.title.win }),
  ).toBeVisible({ timeout: DISCONNECT_FORFEIT_MS + LOCKED_ROUND_TIMEOUT_MS });
});

test("answers with the keyboard", async ({ page }) => {
  await startBotMatch(page);
  const { answer } = await readCorrectAnswer(page);
  const options = optionButtons(page);
  const correctIndex = (await options.allInnerTexts()).indexOf(answer);

  for (let step = 0; step <= correctIndex; step += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(options.nth(correctIndex)).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.won(text.practiceBotName, ATTACK_DAMAGE),
  );
});

test("keeps the attack still when reduced motion is requested", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startBotMatch(page);

  await answerRound(page, "correct");
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.won(text.practiceBotName, ATTACK_DAMAGE),
  );

  await expect
    .poll(() =>
      page
        .getByRole("main")
        .evaluate((main) => main.getAnimations({ subtree: true }).length),
    )
    .toBe(0);
});

test("asks for confirmation before leaving the match", async ({ page }) => {
  await startBotMatch(page);
  const leaveButton = page.getByRole("button", { name: text.leave.button });
  const dialog = page.getByRole("dialog", { name: text.leave.title });

  await leaveButton.click();
  await expect(dialog.getByText(text.leave.warning)).toBeVisible();
  await dialog.getByRole("button", { name: text.leave.keepPlaying }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText(text.roundCounter(1, ROUND_COUNT))).toBeVisible();

  await leaveButton.click();
  await dialog.getByRole("link", { name: text.leave.confirm }).click();
  await expect(page).toHaveURL(/\/main$/);

  await page.getByRole("link", { name: UI_TEXT.nav.profile }).click();
  await expect(page).toHaveURL(/\/profil$/);
});

test("holds the first practice bot round until the arena tour is skipped", async ({
  page,
  learnerAccount,
}) => {
  await page.goto(PLAY_URL);
  await page.evaluate(
    (key) => localStorage.removeItem(key),
    getGameTourStorageKey("duel-match", learnerAccount.id),
  );
  await page.getByRole("button", { name: UI_TEXT.play.duel.action }).click();
  await page.getByRole("button", { name: UI_TEXT.room.addBot }).click();
  await page.getByRole("button", { name: UI_TEXT.room.markReady }).click();

  const tour = page.getByRole("dialog", { name: UI_TEXT.guide.dialogLabel });
  await expect(
    tour.getByText(UI_TEXT.gameTour.steps["duel-own-health"].title),
  ).toBeVisible();
  await expect(optionButtons(page).first()).toHaveAttribute(
    "aria-disabled",
    "true",
  );

  await tour.getByRole("button", { name: UI_TEXT.guide.skip }).click();
  await expect(tour).toBeHidden();
  await expect(optionButtons(page).first()).not.toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await answerRound(page, "correct");
  await expect(page.getByRole("main").getByRole("status")).toHaveText(
    text.roundStatus.won(text.practiceBotName, ATTACK_DAMAGE),
  );
});
