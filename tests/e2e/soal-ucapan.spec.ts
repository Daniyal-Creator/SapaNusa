import { expect, test, type Page } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import { completeLesson, loadQuestions, recordOnce } from "./lesson-helpers";

const text = UI_TEXT.lesson;
const speaking = text.speaking;
const LESSON_ID = "su-unit-2-lesson-3";
const LESSON_URL = `/belajar/su-unit-2/${LESSON_ID}`;

// Membuka Pelajaran lalu menjawab soal-soal sebelum Soal Ucapan.
async function openSpeakingQuestion(page: Page, query = "") {
  const questions = await loadQuestions(LESSON_ID);
  const speakIndex = questions.findIndex(({ type }) => type === "speak");
  const lastWord = questions[speakIndex].prompt.split(" ").at(-1) ?? "";

  await page.goto(`${LESSON_URL}${query}`);
  await completeLesson(page, questions, { stopBeforeIndex: speakIndex });
  await expect(
    page.getByRole("heading", { name: text.instruction.speak }),
  ).toBeVisible();

  return { questionCount: questions.length, lastWord };
}

test("shows the unclear word and the chances left, then passes on the next try", async ({
  page,
}) => {
  const { lastWord } = await openSpeakingQuestion(page);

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
  const { questionCount, lastWord } = await openSpeakingQuestion(
    page,
    "?ucapan=salah",
  );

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
  const { lastWord } = await openSpeakingQuestion(page, "?transkripsi=gagal");

  await recordOnce(page);
  await expect(page.getByText(speaking.checkFailed)).toBeVisible();

  // Simulasi membaca pengalih dari alamat saat dipanggil, jadi menghapusnya memulihkan transkripsi.
  await page.evaluate(() => history.replaceState(null, "", location.pathname));
  await page.getByRole("button", { name: speaking.retryAction }).click();
  await expect(
    page.getByText(speaking.retry.description([lastWord], 2)),
  ).toBeVisible();
});

test("plays the sentence at normal and slow speed", async ({ page }) => {
  await openSpeakingQuestion(page);

  await page.getByRole("button", { name: speaking.listenSlow }).click();
  await expect(
    page.getByRole("button", { name: text.listening }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: text.listen })).toBeVisible();
  await expect(
    page.getByRole("button", { name: speaking.listenSlow }),
  ).toBeVisible();
});
