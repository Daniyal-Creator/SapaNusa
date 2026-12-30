import type { Page } from "@playwright/test";
import { expect, test } from "./accounts";
import { getLessonExplanation } from "@/lib/db/lesson-explanations";
import { UI_TEXT } from "@/lib/ui-text";
import { completeLesson, loadQuestions, openLesson } from "./lesson-helpers";
import { mockSpeech } from "./service-mocks";

const text = UI_TEXT.lesson;
const CURRENT_LESSON_ID = "su-unit-2-lesson-3";
const CURRENT_LESSON_URL = `/belajar/su-unit-2/${CURRENT_LESSON_ID}`;
const CURRENT_LESSON_TITLE = "Di rumah";
// Pelajaran yang sudah selesai di akun tes dan punya catatan Tingkat Tutur.
const REPEATED_LESSON_ID = "su-unit-1-lesson-2";
const REPEATED_LESSON_URL = `/belajar/su-unit-1/${REPEATED_LESSON_ID}`;

// Tes di berkas ini bisa menyelesaikan Pelajaran, jadi masing-masing memakai akun sendiri.
test.use({ freshAccount: true });

async function loadExplanation(lessonId: string) {
  const explanation = await getLessonExplanation(lessonId);
  if (!explanation) throw new Error(`Pelajaran ${lessonId} tanpa Penjelasan.`);
  return explanation;
}

function countServerActions(page: Page) {
  const counter = { posts: 0 };
  page.on("request", (request) => {
    if (request.headers()["next-action"]) counter.posts += 1;
  });
  return counter;
}

test("opens a new lesson with its Penjelasan before the first question", async ({
  page,
}) => {
  const explanation = await loadExplanation(CURRENT_LESSON_ID);
  const questions = await loadQuestions(CURRENT_LESSON_ID);
  const openExplanation = page.getByRole("button", {
    name: text.explanation.open,
  });

  await page.goto(CURRENT_LESSON_URL);
  await expect(
    page.getByRole("heading", { level: 1, name: CURRENT_LESSON_TITLE }),
  ).toBeVisible();
  await expect(page.getByText(explanation.explanation)).toBeVisible();
  const vocabularyList = page
    .getByRole("region", { name: text.explanation.vocabulary })
    .getByRole("listitem");
  for (const { word, meaning } of explanation.words) {
    const item = vocabularyList.filter({
      has: page.getByText(word, { exact: true }),
    });
    await expect(item.getByText(meaning)).toBeVisible();
  }
  await expect(
    page.getByText(explanation.example.sentence, { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: text.explanation.note }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: text.explanation.start }).click();
  await expect(
    page.getByText(text.questionNumber(1, questions.length)),
  ).toBeVisible();
  await expect(openExplanation).toHaveCount(0);
});

test("plays the Penjelasan aloud and still starts when the sound fails", async ({
  page,
}) => {
  const { words, example } = await loadExplanation(CURRENT_LESSON_ID);
  const listenToWord = page.getByRole("button", {
    name: text.explanation.listenTo(words[0].word),
  });

  await mockSpeech(page, "plays");
  await page.goto(CURRENT_LESSON_URL);
  await listenToWord.click();
  await expect(listenToWord).toHaveAttribute("aria-disabled", "true");
  await expect(page.getByText(UI_TEXT.speechNotice.playing)).toBeVisible();
  await expect(listenToWord).toHaveAttribute("aria-disabled", "false");
  await expect(page.getByText(text.listenFailed)).toHaveCount(0);

  await mockSpeech(page, "fails");
  await page
    .getByRole("button", { name: text.explanation.listenTo(example.sentence) })
    .click();
  await expect(page.getByText(text.listenFailed)).toBeVisible();

  await page.getByRole("button", { name: text.explanation.start }).click();
  await expect(
    page.getByRole("progressbar", { name: text.progress }),
  ).toBeVisible();
});

test("repeats a finished lesson from the first question and reopens its Penjelasan", async ({
  page,
}) => {
  const { note } = await loadExplanation(REPEATED_LESSON_ID);
  const questions = await loadQuestions(REPEATED_LESSON_ID);

  await page.goto(REPEATED_LESSON_URL);
  await expect(
    page.getByText(text.questionNumber(1, questions.length)),
  ).toBeVisible();

  await page.getByRole("button", { name: text.explanation.open }).click();
  await expect(
    page.getByRole("heading", { name: text.explanation.note }),
  ).toBeVisible();
  await expect(page.getByText(note ?? "")).toBeVisible();

  await page.getByRole("button", { name: text.explanation.start }).click();
  await completeLesson(page, questions, { stopBeforeIndex: 1 });
  await expect(
    page.getByText(text.questionNumber(2, questions.length)),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: text.explanation.open }),
  ).toHaveCount(0);
});

test("reads the Penjelasan from the result without sending the result again", async ({
  page,
}) => {
  const questions = await loadQuestions(REPEATED_LESSON_ID);
  const resultTitle = page.getByRole("heading", {
    level: 1,
    name: text.result.title,
  });

  await openLesson(page, REPEATED_LESSON_URL);
  await completeLesson(page, questions);
  await expect(resultTitle).toBeVisible();

  const serverActions = countServerActions(page);
  await page.getByRole("button", { name: text.explanation.open }).click();
  await expect(resultTitle).toBeHidden();
  await page
    .getByRole("button", { name: text.explanation.backToResult })
    .click();

  await expect(resultTitle).toBeVisible();
  await expect(page.getByText(text.result.alreadyEarned)).toBeVisible();
  expect(serverActions.posts).toBe(0);
});
