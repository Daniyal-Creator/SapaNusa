import { expect, type Page } from "@playwright/test";
import { getLessonQuestions } from "@/lib/db/lessons";
import { describeCorrectAnswer } from "@/lib/lesson/check-answer";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import type { Question, TapQuestion } from "@/lib/validators/question";
import { dropLastWordsUntilFailing, mockTranscription } from "./service-mocks";

const text = UI_TEXT.lesson;

export async function loadQuestions(lessonId: string) {
  const questions = await getLessonQuestions(lessonId);
  if (!questions) throw new Error(`Pelajaran ${lessonId} tidak punya soal.`);
  return questions;
}

// Pelajaran yang sedang berjalan dibuka dengan Penjelasan; Pelajaran yang diulang dan Tes Unit langsung ke Soal.
export async function passExplanationIfShown(page: Page) {
  const startPractice = page.getByRole("button", {
    name: text.explanation.start,
  });
  const questionProgress = page.getByRole("progressbar", {
    name: text.progress,
  });

  await expect(startPractice.or(questionProgress)).toBeVisible();
  // Klik sebelum hidrasi selesai tidak berpengaruh, jadi ulangi sampai Soal tampil.
  await expect(async () => {
    if (await startPractice.isVisible()) await startPractice.click();
    await expect(questionProgress).toBeVisible({ timeout: 1000 });
  }).toPass();
}

export async function openLesson(page: Page, lessonUrl: string) {
  await page.goto(lessonUrl);
  await passExplanationIfShown(page);
}

export async function startCurrentLesson(
  page: Page,
  languageCode: "su" | "jv",
) {
  await page.goto(`/belajar?${LANGUAGE_PARAM}=${languageCode}`);
  await page
    .getByRole("button", {
      name: new RegExp(UI_TEXT.learn.lessonStatus.current),
    })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: UI_TEXT.learn.startLesson })
    .click();
  await passExplanationIfShown(page);
}

// Soal susun kata dijawab lewat keyboard: fokus ke potongan lalu Enter.
async function giveAnswer(
  page: Page,
  question: TapQuestion,
  isCorrect: boolean,
) {
  if (question.type === "arrange") {
    const words = isCorrect
      ? question.answer.words
      : [...question.answer.words].reverse();

    for (const word of words) {
      const piece = page
        .getByRole("group", { name: text.pieces })
        .getByRole("button", { name: word, exact: true });
      await piece.focus();
      await page.keyboard.press("Enter");
    }
    return;
  }

  const { options } = question.payload;
  const optionIndex = isCorrect
    ? question.answer.optionIndex
    : (question.answer.optionIndex + 1) % options.length;
  await page
    .getByRole("group", { name: text.options })
    .getByRole("button", { name: options[optionIndex], exact: true })
    .click();
}

// Satu ucapan dengan mikrofon palsu: mulai merekam, lalu berhenti.
export async function recordOnce(page: Page) {
  await page.getByRole("button", { name: text.speaking.micStart }).click();
  const stopButton = page.getByRole("button", { name: text.speaking.micStop });
  await expect(stopButton).toBeVisible();
  await stopButton.click();
}

// Percobaan pertama terdengar kurang, percobaan kedua benar.
async function speakSentence(page: Page, sentence: string) {
  await mockTranscription(page, [
    dropLastWordsUntilFailing(sentence),
    sentence,
  ]);
  await recordOnce(page);
  await expect(page.getByText(text.speaking.retry.title)).toBeVisible();
  await page.getByRole("button", { name: text.speaking.retry.action }).click();

  await recordOnce(page);
  await expect(page.getByText(text.speaking.passed.title)).toBeVisible();
  await page
    .getByRole("button", { name: text.speaking.passed.action, exact: true })
    .click();
}

type CompleteLessonOptions = {
  wrongQuestionIndexes?: number[];
  // Berhenti sebelum soal ini, untuk tes yang ingin tiba di soal tertentu.
  stopBeforeIndex?: number;
};

export async function completeLesson(
  page: Page,
  questions: Question[],
  {
    wrongQuestionIndexes = [],
    stopBeforeIndex = questions.length,
  }: CompleteLessonOptions = {},
) {
  for (const [index, question] of questions
    .slice(0, stopBeforeIndex)
    .entries()) {
    await expect(
      page.getByText(text.questionNumber(index + 1, questions.length)),
    ).toBeVisible();

    if (question.type === "speak") {
      await speakSentence(page, question.prompt);
      continue;
    }

    const isCorrect = !wrongQuestionIndexes.includes(index);
    const feedbackTitle = isCorrect
      ? text.feedback.correct
      : text.feedback.wrong;
    const feedback = page
      .getByRole("status")
      .filter({ hasText: feedbackTitle });

    await giveAnswer(page, question, isCorrect);
    await page.getByRole("button", { name: text.check }).click();

    await expect(feedback).toBeVisible();
    if (!isCorrect) {
      await expect(feedback).toContainText(
        text.feedback.correctAnswer(describeCorrectAnswer(question)),
      );
    }

    const isLastQuestion = index === questions.length - 1;
    await page
      .getByRole("button", {
        name: isLastQuestion ? text.seeResult : text.continue,
        exact: true,
      })
      .click();
  }
}
