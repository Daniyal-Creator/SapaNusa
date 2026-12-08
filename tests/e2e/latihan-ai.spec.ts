import { expect, test } from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getAiPracticeXp } from "@/lib/xp";
import { mockSpeech, mockTranscription, mockTutor } from "./service-mocks";
import { isDesktop } from "./viewport";

const text = UI_TEXT.tutor;
const TUTOR_URL = `/latihan-ai?${LANGUAGE_PARAM}=jv`;
const LEARNER_SENTENCE = "Sampun, aku sampun mangan sega goreng.";
const NUSA_REPLY = "Wah, sekul goreng! Ngangge endhog boten?";
const LEARNER_CORRECTION = {
  learnerSentence: LEARNER_SENTENCE,
  mistakes: [
    {
      word: "aku",
      correction: "kula",
      explanation: "Kata “saya” dalam krama.",
      type: "politeness" as const,
    },
    {
      word: "mangan",
      correction: "nedha",
      explanation: "“Makan” untuk diri sendiri dalam krama.",
      type: "politeness" as const,
    },
    {
      word: "sega",
      correction: "sekul",
      explanation: "“Nasi” dalam krama.",
      type: "politeness" as const,
    },
  ],
  correctedSentence: "Sampun, kula sampun nedha sekul goreng.",
};

test.beforeEach(async ({ page }) => {
  await mockSpeech(page, "plays");
  await mockTutor(page, {
    replies: [NUSA_REPLY],
    corrections: { [LEARNER_SENTENCE]: LEARNER_CORRECTION },
  });
});

test("one typed turn shows a streamed reply and a correction card", async ({
  page,
}) => {
  await page.goto(TUTOR_URL);
  await expect(page.getByRole("status").first()).toHaveText(text.status.ready);

  await page.getByLabel(text.inputLabel).fill(LEARNER_SENTENCE);
  await page.getByRole("button", { name: text.send }).click();

  const chat = page.getByRole("main");
  await expect(chat.getByText(LEARNER_SENTENCE)).toBeVisible();
  await expect(chat.getByText(text.correction.count(3))).toBeVisible();
  await expect(
    chat.getByText("Sampun, kula sampun nedha sekul goreng."),
  ).toBeVisible();
  await expect(chat.getByText(NUSA_REPLY)).toBeVisible();

  if (isDesktop(page)) {
    await expect(
      page.getByRole("complementary").getByText(text.correction.count(3)),
    ).toBeVisible();
  }

  // Lewat keyboard: di 360 px lencana dev-tools Next bisa menutupi footer di mode dev.
  await page.getByRole("button", { name: text.endSession }).press("Enter");
  await expect(
    page.getByRole("heading", { name: text.summary.title }),
  ).toBeVisible();
  await expect(
    page.getByText(UI_TEXT.xpReward(getAiPracticeXp(1))),
  ).toBeVisible();
});

test("keeps the conversation going when the reply fails", async ({ page }) => {
  await mockTutor(page, { replies: [null] });
  await page.goto(TUTOR_URL);
  await page.getByLabel(text.inputLabel).fill("Kula sampun nedha.");
  await page.getByRole("button", { name: text.send }).click();

  await expect(page.getByText(text.replyFailed)).toBeVisible();
  await expect(page.getByText(text.correction.none)).toBeVisible();
  await expect(page.getByLabel(text.inputLabel)).toBeEnabled();
});

test("keeps Nusa's reply as text when her voice fails", async ({ page }) => {
  await mockSpeech(page, "fails");
  await page.goto(TUTOR_URL);
  await page.getByLabel(text.inputLabel).fill(LEARNER_SENTENCE);
  await page.getByRole("button", { name: text.send }).click();

  await expect(page.getByText(NUSA_REPLY)).toBeVisible();
  await expect(page.getByText(text.voiceFailed)).toBeVisible();
  await expect(page.getByLabel(text.inputLabel)).toBeEnabled();
});

test("speaks into the microphone and switches modes", async ({ page }) => {
  await mockTranscription(page, [LEARNER_SENTENCE]);
  await page.goto(TUTOR_URL);
  const mic = page.getByRole("button", { name: text.micStart });

  await mic.click();
  await expect(page.getByRole("status").first()).toHaveText(
    text.status.listening,
  );
  await page.getByRole("button", { name: text.micStop }).click();
  await expect(page.getByText(LEARNER_SENTENCE)).toBeVisible();

  await page
    .getByRole("group", { name: text.modesLabel })
    .filter({ visible: true })
    .getByRole("button", { name: text.modes.card })
    .click();
  await expect(
    page.getByRole("heading", { name: text.title(text.modes.card) }),
  ).toBeVisible();
  await expect(
    page.getByText("Sugeng rawuh ing warung! Badhe dhahar menapa?"),
  ).toBeVisible();
});
