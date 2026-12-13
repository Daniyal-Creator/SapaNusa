import type { Page } from "@playwright/test";
import { expect, markLessonsCompleted, test } from "./accounts";
import { buildAksaraPathHref } from "@/lib/aksara/routes";
import {
  buildAksaraLessonPath,
  completeAksaraLesson,
  expectNoHorizontalOverflow,
  loadAksaraLesson,
  passAksaraIntro,
} from "./aksara-helpers";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;
const SUNDANESE_KEY_COUNT = 48;
const FIRST_UNIT_ID = "aksara-su-unit-1";
const FIRST_LESSON_ID = "aksara-su-unit-1-lesson-1";
// Pelajaran dengan nilai sempurna: XP Pelajaran ditambah bonus nilai sempurna.
const PERFECT_LESSON_XP = 30;
const SECOND_LESSON_PATH =
  "/belajar/aksara/aksara-su-unit-1/aksara-su-unit-1-lesson-2";
// Pelajaran Aksara pertama memperkenalkan a, i, dan u.
const FIRST_LESSON_KEY_COUNT = 3;

test.use({ freshAccount: true });

async function openCurrentLessonDetails(page: Page) {
  await page.goto(buildAksaraPathHref("su"));
  await page
    .getByRole("button", { name: new RegExp(text.lessonStatus.current) })
    .click();
  return page.getByRole("dialog").getByRole("link", { name: text.startLesson });
}

test("opens only the first aksara lesson for a new learner", async ({
  page,
}) => {
  await expect(await openCurrentLessonDetails(page)).toHaveAttribute(
    "href",
    new RegExp(`${FIRST_LESSON_ID}$`),
  );
  await page.keyboard.press("Escape");
  await expect(
    page
      .getByText(UI_TEXT.aksara.board.emptyCollection)
      .filter({ visible: true }),
  ).toBeVisible();
});

test("rejects a locked aksara lesson opened by its URL", async ({ page }) => {
  await page.goto(SECOND_LESSON_PATH);

  await expect(
    page.getByRole("heading", { name: UI_TEXT.lesson.lockedTitle }),
  ).toBeVisible();
});

test("follows the learner's saved aksara progress", async ({
  page,
  learnerAccount,
}) => {
  await markLessonsCompleted(learnerAccount, [FIRST_LESSON_ID]);

  await expect(await openCurrentLessonDetails(page)).toHaveAttribute(
    "href",
    new RegExp(`${SECOND_LESSON_PATH}$`),
  );
  await page.keyboard.press("Escape");
  await expect(
    page
      .getByText(
        UI_TEXT.aksara.keyboard.collected(
          FIRST_LESSON_KEY_COUNT,
          SUNDANESE_KEY_COUNT,
        ),
      )
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
});

test("saves a finished aksara lesson and opens the next one", async ({
  page,
}) => {
  const loaded = loadAksaraLesson(FIRST_UNIT_ID, FIRST_LESSON_ID);
  const questionCount = loaded.lesson.questions.length;

  await page.goto(buildAksaraLessonPath(FIRST_UNIT_ID, FIRST_LESSON_ID));
  await passAksaraIntro(page, questionCount);
  await completeAksaraLesson(page, loaded);

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: UI_TEXT.aksara.completion.title,
    }),
  ).toBeVisible();
  await expect(
    page.getByText(UI_TEXT.xpReward(PERFECT_LESSON_XP)),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: UI_TEXT.aksara.completion.newCollection,
    }),
  ).toBeVisible();

  await page
    .getByRole("link", { name: UI_TEXT.aksara.completion.backToPath })
    .click();
  await expect(await openCurrentLessonDetails(page)).toHaveAttribute(
    "href",
    new RegExp(`${SECOND_LESSON_PATH}$`),
  );
  await page.keyboard.press("Escape");
  await expect(
    page
      .getByText(
        UI_TEXT.aksara.keyboard.collected(
          FIRST_LESSON_KEY_COUNT,
          SUNDANESE_KEY_COUNT,
        ),
      )
      .filter({ visible: true })
      .first(),
  ).toBeVisible();
});

test.describe("Penjelasan aksara", () => {
  const explanationText = UI_TEXT.lesson.explanation;

  test("opens a new aksara lesson with Penjelasan, then Kartu Kenalan, then the first question", async ({
    page,
  }) => {
    const { lesson } = loadAksaraLesson(FIRST_UNIT_ID, FIRST_LESSON_ID);

    await page.goto(buildAksaraLessonPath(FIRST_UNIT_ID, FIRST_LESSON_ID));
    await expect(
      page.getByRole("heading", { level: 1, name: "a, i, u" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: UI_TEXT.aksara.explanation.examples }),
    ).toBeVisible();
    await expect(page.getByText("ini", { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await expect(async () => {
      await page
        .getByRole("button", {
          name: UI_TEXT.aksara.explanation.continueToIntro,
        })
        .click();
      await expect(
        page.getByText(UI_TEXT.aksara.intro.eyebrow, { exact: false }),
      ).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expectNoHorizontalOverflow(page);

    await passAksaraIntro(page, lesson.questions.length);
    await expect(
      page.getByRole("button", { name: explanationText.open }),
    ).toHaveCount(0);
  });

  test("opens a review lesson with Penjelasan and no Kartu Kenalan", async ({
    page,
    learnerAccount,
  }) => {
    await markLessonsCompleted(learnerAccount, [
      FIRST_LESSON_ID,
      "aksara-su-unit-1-lesson-2",
      "aksara-su-unit-1-lesson-3",
    ]);
    const reviewLessonId = "aksara-su-unit-1-lesson-4";
    const { lesson } = loadAksaraLesson(FIRST_UNIT_ID, reviewLessonId);

    await page.goto(buildAksaraLessonPath(FIRST_UNIT_ID, reviewLessonId));
    await expect(
      page.getByRole("heading", { level: 1, name: "Ulang swara" }),
    ).toBeVisible();
    await expect(async () => {
      await page
        .getByRole("button", { name: explanationText.start, exact: true })
        .click();
      await expect(
        page.getByText(
          UI_TEXT.lesson.questionNumber(1, lesson.questions.length),
        ),
      ).toBeVisible({ timeout: 1000 });
    }).toPass();
  });

  test("starts the unit test at its first question", async ({
    page,
    learnerAccount,
  }) => {
    await markLessonsCompleted(
      learnerAccount,
      [1, 2, 3, 4].map((order) => `aksara-su-unit-1-lesson-${order}`),
    );
    const unitTestId = "aksara-su-unit-1-lesson-5";
    const { lesson } = loadAksaraLesson(FIRST_UNIT_ID, unitTestId);

    await page.goto(buildAksaraLessonPath(FIRST_UNIT_ID, unitTestId));
    await expect(
      page.getByText(UI_TEXT.lesson.questionNumber(1, lesson.questions.length)),
    ).toBeVisible();
  });

  test("repeats a finished aksara lesson from the first question and reopens its Penjelasan", async ({
    page,
    learnerAccount,
  }) => {
    await markLessonsCompleted(learnerAccount, [FIRST_LESSON_ID]);
    const { lesson } = loadAksaraLesson(FIRST_UNIT_ID, FIRST_LESSON_ID);
    const firstQuestion = page.getByText(
      UI_TEXT.lesson.questionNumber(1, lesson.questions.length),
    );

    await page.goto(buildAksaraLessonPath(FIRST_UNIT_ID, FIRST_LESSON_ID));
    await expect(firstQuestion).toBeVisible();

    await expect(async () => {
      await page.getByRole("button", { name: explanationText.open }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: "a, i, u" }),
      ).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page
      .getByRole("button", { name: explanationText.start, exact: true })
      .click();
    await expect(firstQuestion).toBeVisible();
  });
});
