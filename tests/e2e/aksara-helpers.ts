import { expect, type Page } from "@playwright/test";
import { buildAksaraLesson } from "@/lib/aksara/build-lesson";
import { findAksaraLesson } from "@/lib/aksara/curriculum";
import type {
  AksaraKey,
  AksaraLesson,
  AksaraQuestion,
  AksaraScript,
} from "@/lib/aksara/types";
import { UI_TEXT } from "@/lib/ui-text";

const lessonText = UI_TEXT.lesson;
const aksaraText = UI_TEXT.aksara;

export type LoadedAksaraLesson = {
  script: AksaraScript;
  lesson: AksaraLesson;
};

export function loadAksaraLesson(
  unitId: string,
  lessonId: string,
): LoadedAksaraLesson {
  const located = findAksaraLesson(unitId, lessonId);
  const lesson = buildAksaraLesson(unitId, lessonId);
  if (!located || !lesson) {
    throw new Error(`Pelajaran Aksara ${lessonId} tidak ditemukan.`);
  }
  return { script: located.script, lesson };
}

/** Layar tidak boleh melebar sampai perlu digulir ke samping, terutama di lebar 360 px. */
export async function expectNoHorizontalOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
}

export function buildAksaraLessonPath(unitId: string, lessonId: string) {
  return `/belajar/aksara/${unitId}/${lessonId}`;
}

// Klik sebelum hidrasi selesai tidak berpengaruh, jadi ulangi sampai layar berikutnya tampil.
async function clickUntilVisible(
  page: Page,
  buttonName: string,
  nextScreen: ReturnType<Page["getByText"]>,
) {
  await expect(async () => {
    const button = page.getByRole("button", { name: buttonName, exact: true });
    if (await button.isVisible()) await button.click();
    await expect(nextScreen).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/** Melewati Penjelasan dan Kartu Kenalan (bila ada) sampai Soal pertama tampil. */
export async function passAksaraIntro(page: Page, questionCount: number) {
  const firstQuestion = page.getByText(
    lessonText.questionNumber(1, questionCount),
  );
  const advanceButtons = [
    aksaraText.explanation.continueToIntro,
    aksaraText.intro.next,
    aksaraText.intro.startQuestions,
  ].map((name) => page.getByRole("button", { name, exact: true }));

  // Klik sebelum hidrasi selesai tidak berpengaruh, jadi ulangi sampai Soal pertama tampil.
  await expect(async () => {
    for (const button of advanceButtons) {
      while (await button.isVisible()) await button.click();
    }
    await expect(firstQuestion).toBeVisible({ timeout: 1000 });
  }).toPass();
}

// Jawaban tulis dipecah menjadi tombol keyboard dengan mencocokkan teks tombol terpanjang lebih dulu.
function splitIntoKeys(script: AksaraScript, answer: string): AksaraKey[] {
  const keysByLength = [...script.keys].sort(
    (first, second) => second.insert.length - first.insert.length,
  );
  const keys: AksaraKey[] = [];
  let rest = answer;
  while (rest.length > 0) {
    const key = keysByLength.find((candidate) =>
      rest.startsWith(candidate.insert),
    );
    if (!key) throw new Error(`Tidak ada tombol untuk "${rest}".`);
    keys.push(key);
    rest = rest.slice(key.insert.length);
  }
  return keys;
}

async function typeOnKeyboard(
  page: Page,
  script: AksaraScript,
  answer: string,
) {
  const writingArea = page.getByRole("button", {
    name: aksaraText.writingSheet.tapToWrite,
  });
  if (await writingArea.isVisible()) await writingArea.click();

  const keyboard = page.getByRole("region", {
    name: aksaraText.keyboard.label(script.name),
  });
  for (const key of splitIntoKeys(script, answer)) {
    const keyButton = keyboard.getByRole("button", {
      name: aksaraText.keyboard.keyLabel(key.latin, key.name),
      exact: true,
    });
    if (!(await keyButton.isVisible())) {
      await keyboard
        .getByRole("tab", {
          name: aksaraText.groupLabels[script.languageCode][key.group],
        })
        .click();
    }
    // Di dalam Soal, tombol hanya menampilkan bentuk aksara tanpa huruf Latin.
    await expect(keyButton).not.toContainText(key.latin);
    await keyButton.click();
  }
  await expectNoHorizontalOverflow(page);
}

// Potongan dipilih sesuai urutan jawaban dengan mencocokkan awal sisa jawaban.
async function arrangePieces(page: Page, pieces: string[], answer: string) {
  const remaining = pieces.map((piece, index) => ({ piece, index }));
  let rest = answer;
  while (rest.length > 0) {
    const position = remaining.findIndex(({ piece }) => rest.startsWith(piece));
    const [{ piece }] = remaining.splice(position, 1);
    const pieceButton = page
      .getByRole("group", { name: lessonText.pieces })
      .getByRole("button", { name: piece, exact: true })
      .first();
    await pieceButton.focus();
    await page.keyboard.press("Enter");
    rest = rest.slice(piece.length);
  }
}

async function answerCorrectly(
  page: Page,
  script: AksaraScript,
  question: AksaraQuestion,
) {
  switch (question.type) {
    case "recognize":
    case "pick":
      await page
        .getByRole("group", { name: lessonText.options })
        .getByRole("button", {
          name: question.options[question.answerIndex],
          exact: true,
        })
        .click();
      return;
    case "write":
      await typeOnKeyboard(page, script, question.answer);
      return;
    case "arrange":
      await arrangePieces(page, question.pieces, question.answer);
  }
}

/** Menjawab semua Soal dengan benar sampai layar akhir tampil. */
export async function completeAksaraLesson(
  page: Page,
  { script, lesson }: LoadedAksaraLesson,
) {
  const { questions } = lesson;
  for (const [index, question] of questions.entries()) {
    await expect(
      page.getByText(lessonText.questionNumber(index + 1, questions.length)),
    ).toBeVisible();
    await answerCorrectly(page, script, question);
    await page
      .getByRole("button", { name: lessonText.check })
      .filter({ visible: true })
      .click();

    const isLastQuestion = index === questions.length - 1;
    await clickUntilVisible(
      page,
      isLastQuestion ? lessonText.seeResult : lessonText.continue,
      isLastQuestion
        ? page.getByText(
            aksaraText.completion.score(questions.length, questions.length),
          )
        : page.getByText(
            lessonText.questionNumber(index + 2, questions.length),
          ),
    );
  }
}
