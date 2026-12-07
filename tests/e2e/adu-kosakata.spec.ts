import { expect, test, type Page } from "@playwright/test";
import { VOCABULARY } from "@/lib/db/fixtures";
import { ATTACK_DAMAGE, ROUND_COUNT } from "@/lib/game/duel";
import { MAX_HEALTH } from "@/lib/game/health";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getDuelXpReward } from "@/lib/xp";
import { isDesktop } from "./viewport";

const text = UI_TEXT.duel;
const LANGUAGE_CODE = "su";
const PLAY_URL = `/main?${LANGUAGE_PARAM}=${LANGUAGE_CODE}`;
const MATCH_TIMEOUT_MS = 90_000;
// Ronde di mana pemain terkunci baru selesai saat Bot Latihan menjawab atau waktu habis.
const LOCKED_ROUND_TIMEOUT_MS = 15_000;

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
  await page.getByRole("button", { name: UI_TEXT.room.playBot }).click();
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
      page.getByText(text.roundCounter(round + 1, ROUND_COUNT)).or(playAgain),
    ).toBeVisible();
    if (await playAgain.isVisible()) break;
  }

  await expect(
    page.getByRole("heading", { level: 1, name: text.result.title.win }),
  ).toBeVisible();
  await expect(
    page.getByText(UI_TEXT.xpReward(getDuelXpReward("win")), { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("listitem").filter({
      hasText: `${missedEntry.word} (${missedEntry.indonesianMeaning})`,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: text.backToArena }),
  ).toHaveAttribute("href", "/main");

  await playAgain.click();
  await expect(page.getByText(text.roundCounter(1, ROUND_COUNT))).toBeVisible();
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
