import type { Page } from "@playwright/test";
import { expect, test } from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import type { TutorTurnOutput } from "@/lib/tutor/tutor-turn";
import { UI_TEXT } from "@/lib/ui-text";
import { mockGuide, mockSpeech, mockTranscription } from "./service-mocks";

const text = UI_TEXT.practice;
const PRACTICE_URL = `/latihan-ai?${LANGUAGE_PARAM}=jv`;
const TOPIC = "Salam dan Perkenalan";
const FIRST_TASK = "Asma panjenengan sinten?";
const SECOND_TASK = "Panjenengan saking pundi?";
const WRONG_ANSWER = "Aku jenengku Arya.";
const CORRECT_ANSWER = "Kula nami Arya.";
const CORRECT_SENTENCE = "Nami kula Arya.";

const QUIET_TURN = {
  review: "",
  verdict: null,
  mistakes: [],
  correctSentence: null,
  focusWords: [],
  task: null,
  flourish: "none",
} satisfies Omit<TutorTurnOutput, "lines">;

function taskTurn(greeting: string, task: string): TutorTurnOutput {
  return {
    ...QUIET_TURN,
    lines: [
      { text: greeting, language: "indonesian", isSlow: false },
      { text: task, language: "regional", isSlow: false },
    ],
    task,
  };
}

const OPENING = taskTurn("Halo Arya, yuk kenalan!", FIRST_TASK);
const NEXT_TASK = taskTurn("Mantap, lanjut ya!", SECOND_TASK);
const CORRECT_VERDICT: TutorTurnOutput = {
  ...QUIET_TURN,
  verdict: "correct",
  lines: [
    { text: "Keren, krama-mu pas!", language: "indonesian", isSlow: false },
  ],
};
const NEEDS_FIX: TutorTurnOutput = {
  ...QUIET_TURN,
  review: "Aku adalah ngoko.",
  verdict: "needs-fix",
  mistakes: [
    {
      word: "aku",
      correction: "kula",
      explanation: "Ke simbah pakai krama.",
      type: "politeness",
    },
  ],
  correctSentence: CORRECT_SENTENCE,
  focusWords: ["kula"],
  lines: [
    {
      text: "Hampir! Ke simbah pakai krama, ya.",
      language: "indonesian",
      isSlow: false,
    },
    { text: CORRECT_SENTENCE, language: "regional", isSlow: true },
  ],
};
const CLOSING: TutorTurnOutput = {
  ...QUIET_TURN,
  lines: [
    { text: "Sampai jumpa, Arya!", language: "indonesian", isSlow: false },
  ],
};

// Pertanyaan Nusa tampil di balon ucapannya di atas kepala Nusa.
function taskCard(page: Page, task: string) {
  return page.locator('[aria-live="polite"]').getByText(task, { exact: true });
}

async function startSession(page: Page, method: "voice" | "text") {
  await page.goto(PRACTICE_URL);
  // Radionya tersembunyi di balik kartu, jadi pelajar mengetuk kartunya.
  await page.getByText(text.methodHints[method]).click();
  await expect(
    page.getByRole("radio", { name: new RegExp(text.methods[method]) }),
  ).toBeChecked();
  await page.getByRole("button", { name: TOPIC }).click();
  await expect(taskCard(page, FIRST_TASK)).toBeVisible();
}

async function typeAnswer(page: Page, label: string, answer: string) {
  await page.getByLabel(label).fill(answer);
  await page.getByRole("button", { name: UI_TEXT.tutor.send }).click();
}

test.beforeEach(async ({ page }) => {
  await mockSpeech(page, "plays");
});

test("Nusa reads the opening aloud before the learner presses anything", async ({
  page,
}) => {
  await mockGuide(page, [OPENING, CLOSING]);
  const openingVoice = page.waitForRequest(
    (request) =>
      request.url().endsWith("/api/tts") &&
      request.postDataJSON().text.startsWith(OPENING.lines[0].text),
  );
  await startSession(page, "voice");

  await openingVoice;
});

test("Ngobrol Teks: a wrong answer is fixed by imitating the Contoh Benar", async ({
  page,
}) => {
  await mockGuide(page, [OPENING, NEEDS_FIX, NEXT_TASK, CLOSING]);
  await startSession(page, "text");

  await typeAnswer(page, UI_TEXT.tutor.inputLabel, WRONG_ANSWER);
  await expect(page.getByText(text.chancesLeft(2))).toBeVisible();

  await typeAnswer(page, text.imitateInputLabel, CORRECT_SENTENCE);
  await expect(taskCard(page, SECOND_TASK)).toBeVisible();
  await expect(page.getByText(text.story.sceneLabel(2, 5))).toBeVisible();

  await page.getByRole("button", { name: text.endSession }).click();
  await expect(
    page.getByRole("heading", { name: text.summary.title }),
  ).toBeVisible();
  await expect(page.getByText(text.summary.body(1, 5))).toBeVisible();
  await expect(page.getByText(text.summary.noXp(3))).toBeVisible();
});

test("Ngobrol Teks: two failed imitations move on to the next task", async ({
  page,
}) => {
  await mockGuide(page, [OPENING, NEEDS_FIX, NEXT_TASK]);
  await startSession(page, "text");

  await typeAnswer(page, UI_TEXT.tutor.inputLabel, WRONG_ANSWER);
  await typeAnswer(page, text.imitateInputLabel, "Salah total");
  await expect(page.getByText(text.chancesLeft(1))).toBeVisible();
  await typeAnswer(page, text.imitateInputLabel, "Salah lagi");

  await expect(taskCard(page, SECOND_TASK)).toBeVisible();
});

test("Ngobrol Suara: holding the button sends the answer", async ({ page }) => {
  await mockGuide(page, [OPENING, CORRECT_VERDICT, NEXT_TASK]);
  await mockTranscription(page, [CORRECT_ANSWER]);
  await startSession(page, "voice");

  const button = page.getByRole("button", { name: text.holdToTalk });
  await button.hover();
  await page.mouse.down();
  await expect(
    page.getByRole("button", { name: text.releaseToSend }),
  ).toBeVisible();
  // Mikrofon palsu berbunyi 1,5 detik lalu hening 1,5 detik, jadi tahan dua detik agar pasti ada suara.
  await page.waitForTimeout(2_000);
  await page.mouse.up();

  await expect(page.getByText(CORRECT_ANSWER)).toBeVisible();
  await expect(taskCard(page, SECOND_TASK)).toBeVisible();
});

test("Ngobrol Suara: a refused microphone offers Ngobrol Teks with the same task", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException("Ditolak", "NotAllowedError"));
  });
  await mockGuide(page, [OPENING]);
  await startSession(page, "voice");

  await page.getByRole("button", { name: text.holdToTalk }).click();
  await page.getByRole("button", { name: text.switchToText }).click();

  await expect(page.getByLabel(UI_TEXT.tutor.inputLabel)).toBeVisible();
  await expect(taskCard(page, FIRST_TASK)).toBeVisible();
});

test("offers a retry when Nusa cannot answer", async ({ page }) => {
  await mockGuide(page, [null, OPENING]);
  await page.goto(PRACTICE_URL);
  await page.getByRole("button", { name: TOPIC }).click();

  await expect(page.getByText(text.nusaFailed)).toBeVisible();
  await page.getByRole("button", { name: text.retry }).click();
  await expect(taskCard(page, FIRST_TASK)).toBeVisible();
});
