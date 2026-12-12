import type { Page } from "@playwright/test";
import { expect, test } from "./accounts";
import { UI_TEXT } from "@/lib/ui-text";
import {
  completeLesson,
  loadQuestions,
  openLesson,
  recordOnce,
} from "./lesson-helpers";
import {
  dropLastWordsUntilFailing,
  mockSpeech,
  mockTranscription,
  type TranscriptAnswer,
} from "./service-mocks";

const text = UI_TEXT.lesson;
const speaking = text.speaking;
const LESSON_ID = "su-unit-2-lesson-3";
const LESSON_URL = `/belajar/su-unit-2/${LESSON_ID}`;

type HeardAs = "unclear" | "clear" | "failure";

// Membuka Pelajaran, menjawab soal-soal sebelum Soal Ucapan, lalu mengatur apa yang "terdengar" di setiap percobaan.
async function openSpeakingQuestion(page: Page, attempts: HeardAs[] = []) {
  const questions = await loadQuestions(LESSON_ID);
  const speakIndex = questions.findIndex(({ type }) => type === "speak");
  const sentence = questions[speakIndex].prompt;
  const lastWord = sentence.split(" ").at(-1) ?? "";
  const heardAs: Record<HeardAs, TranscriptAnswer> = {
    unclear: dropLastWordsUntilFailing(sentence),
    clear: sentence,
    failure: null,
  };

  await openLesson(page, LESSON_URL);
  await completeLesson(page, questions, { stopBeforeIndex: speakIndex });
  await mockTranscription(
    page,
    attempts.map((attempt) => heardAs[attempt]),
  );
  await expect(
    page.getByRole("heading", { name: text.instruction.speak }),
  ).toBeVisible();

  return { questionCount: questions.length, lastWord };
}

test("shows the unclear word and the chances left, then passes on the next try", async ({
  page,
}) => {
  const { lastWord } = await openSpeakingQuestion(page, ["unclear", "clear"]);

  await recordOnce(page);
  await expect(page.getByText(speaking.retry.title)).toBeVisible();
  await expect(
    page.getByText(speaking.retry.description([lastWord], 2)),
  ).toBeVisible();
  await expect(page.getByText(speaking.heard)).toBeVisible();

  await page.getByRole("button", { name: speaking.retry.action }).click();
  await recordOnce(page);
  await expect(page.getByText(speaking.passed.title)).toBeVisible();
  await expect(page.getByText(speaking.score(100))).toBeVisible();
});

test("moves on without points when the last chance fails", async ({ page }) => {
  const { questionCount, lastWord } = await openSpeakingQuestion(page, [
    "unclear",
  ]);

  for (const chancesLeft of [2, 1]) {
    await recordOnce(page);
    await expect(
      page.getByText(speaking.retry.description([lastWord], chancesLeft)),
    ).toBeVisible();
    await page.getByRole("button", { name: speaking.retry.action }).click();
  }
  await recordOnce(page);
  await expect(page.getByText(speaking.exhausted.title)).toBeVisible();
  await page
    .getByRole("button", { name: speaking.exhausted.action, exact: true })
    .click();

  await expect(
    page.getByText(text.result.score(questionCount - 1, questionCount)),
  ).toBeVisible();
  await expect(page.getByText(text.result.perfectBonus)).toHaveCount(0);
});

test("explains a blocked microphone and lets the player skip", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("Izin ditolak", "NotAllowedError"));
  });
  const { questionCount } = await openSpeakingQuestion(page);

  await page.getByRole("button", { name: speaking.micStart }).click();
  await expect(page.getByText(speaking.permissionDenied)).toBeVisible();
  await page.getByRole("button", { name: speaking.skip }).click();

  await expect(
    page.getByText(text.result.score(questionCount - 1, questionCount)),
  ).toBeVisible();
});

test("keeps every chance when the transcription fails", async ({ page }) => {
  const { lastWord } = await openSpeakingQuestion(page, ["failure", "unclear"]);

  await recordOnce(page);
  await expect(page.getByText(speaking.checkFailed)).toBeVisible();
  await page.getByRole("button", { name: speaking.retryAction }).click();
  await expect(
    page.getByText(speaking.retry.description([lastWord], 2)),
  ).toBeVisible();
});

test("plays the sentence at normal and slow speed", async ({ page }) => {
  await openSpeakingQuestion(page);
  // Dipasang setelah tiba di soal: mencegat permintaan membuat lencana dev Next melebar di 360 px.
  await mockSpeech(page, "plays");

  await page.getByRole("button", { name: speaking.listenSlow }).click();
  await expect(
    page.getByRole("button", { name: text.listening }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: text.listen })).toBeVisible();
  await expect(
    page.getByRole("button", { name: speaking.listenSlow }),
  ).toBeVisible();
});
