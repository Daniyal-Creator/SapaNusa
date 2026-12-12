import { expect, markLessonsCompleted, test } from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import {
  completeLesson,
  loadQuestions,
  openLesson,
  startCurrentLesson,
} from "./lesson-helpers";
import { mockSpeech } from "./service-mocks";

const text = UI_TEXT.lesson;
const SUNDA_LESSON_ID = "su-unit-2-lesson-3";
const SUNDA_LESSON_URL = `/belajar/su-unit-2/${SUNDA_LESSON_ID}`;
const JAWA_LESSON_ID = "jv-unit-3-lesson-3";
const SUNDA_BACK_URL = `/belajar?${LANGUAGE_PARAM}=su`;
const SUNDA_UNIT_TEST_ID = "su-unit-2-lesson-5";

// Tes di berkas ini menyelesaikan Pelajaran, jadi masing-masing memakai akun sendiri.
test.use({ freshAccount: true });

test("completes a lesson from Belajar with a perfect score and a new level", async ({
  page,
}) => {
  const questions = await loadQuestions(SUNDA_LESSON_ID);

  await startCurrentLesson(page, "su");
  await expect(page).toHaveURL(new RegExp(`${SUNDA_LESSON_URL}$`));
  await completeLesson(page, questions);

  await expect(
    page.getByRole("heading", { level: 1, name: text.result.title }),
  ).toBeVisible();
  await expect(
    page.getByText(text.result.score(questions.length, questions.length)),
  ).toBeVisible();
  await expect(page.getByText(text.result.perfectBonus)).toBeVisible();
  await expect(page.getByText(UI_TEXT.xpReward(30))).toBeVisible();
  await expect(
    page.getByRole("heading", { name: UI_TEXT.achievement.level.title(4) }),
  ).toBeVisible();

  await page.getByRole("link", { name: text.result.back }).click();
  await expect(page).toHaveURL(SUNDA_BACK_URL);
  await expect(
    page.getByText(UI_TEXT.streak(1)).filter({ visible: true }).first(),
  ).toBeVisible();

  await page.reload();
  await startCurrentLesson(page, "su");
  await expect(page).toHaveURL(/su-unit-2-lesson-4$/);
});

test("keeps the next unit locked after failing the unit test", async ({
  page,
  learnerAccount,
}) => {
  await markLessonsCompleted(learnerAccount, [
    "su-unit-2-lesson-3",
    "su-unit-2-lesson-4",
  ]);
  const questions = await loadQuestions(SUNDA_UNIT_TEST_ID);

  await startCurrentLesson(page, "su");
  await expect(
    page.getByRole("button", { name: text.explanation.open }),
  ).toHaveCount(0);
  await completeLesson(page, questions, {
    wrongQuestionIndexes: questions.flatMap((question, index) =>
      question.type === "speak" ? [] : [index],
    ),
  });

  await expect(
    page.getByRole("heading", { name: text.result.unitTestFailedTitle }),
  ).toBeVisible();
  await expect(page.getByText(text.result.unitTestFailedBody)).toBeVisible();

  await page.goto("/belajar/su-unit-3/su-unit-3-lesson-1");
  await expect(
    page.getByRole("heading", { name: text.lockedTitle }),
  ).toBeVisible();
});

test("shows the right answer after a mistake and gives no bonus", async ({
  page,
}) => {
  const questions = await loadQuestions(JAWA_LESSON_ID);

  await startCurrentLesson(page, "jv");
  await completeLesson(page, questions, { wrongQuestionIndexes: [0] });

  await expect(
    page.getByText(text.result.score(questions.length - 1, questions.length)),
  ).toBeVisible();
  await expect(page.getByText(text.result.perfectBonus)).toHaveCount(0);
  await expect(page.getByText(UI_TEXT.xpReward(30))).toHaveCount(0);
  await expect(page.getByText(/Naik ke Level/)).toHaveCount(0);
});

test("asks for confirmation before leaving the lesson", async ({ page }) => {
  await openLesson(page, SUNDA_LESSON_URL);
  const dialog = page.getByRole("dialog", { name: text.leave.title });

  await page.getByRole("button", { name: text.exit }).click();
  await expect(dialog.getByText(text.leave.warning)).toBeVisible();
  await dialog.getByRole("button", { name: text.leave.keepLearning }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("button", { name: text.exit }).click();
  await dialog.getByRole("link", { name: text.leave.confirm }).click();
  await expect(page).toHaveURL(SUNDA_BACK_URL);

  await page.getByRole("link", { name: UI_TEXT.nav.play }).click();
  await expect(page).toHaveURL(/\/main$/);
});

test("plays the word and explains when the sound fails", async ({ page }) => {
  await mockSpeech(page, "plays");
  await openLesson(page, SUNDA_LESSON_URL);
  const listen = page.getByRole("button", { name: text.listen });

  await listen.click();
  await expect(
    page.getByRole("button", { name: text.listening }),
  ).toBeVisible();
  await expect(listen).toBeVisible();
  await expect(page.getByText(text.listenFailed)).toHaveCount(0);

  await mockSpeech(page, "fails");
  await page.getByRole("button", { name: text.listen }).click();
  await expect(page.getByText(text.listenFailed)).toBeVisible();
});

test("explains a locked lesson reached by its address", async ({ page }) => {
  await page.goto("/belajar/su-unit-3/su-unit-3-lesson-1");

  await expect(
    page.getByRole("heading", { name: text.lockedTitle }),
  ).toBeVisible();
  await page.getByRole("link", { name: text.backToLearn }).click();
  await expect(page).toHaveURL(SUNDA_BACK_URL);
});
