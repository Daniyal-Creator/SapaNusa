import { OPTION_COUNT, type Question } from "@/lib/validators/question";
import type {
  LessonSeed,
  SentenceSeed,
  UnitContentSeed,
  WordSeed,
} from "./lesson-seeds";

const WRONG_OPTION_COUNT = OPTION_COUNT - 1;

// Pasangan [indeks pelajaran, indeks soal] yang dirangkai menjadi lima soal campuran Tes unit.
const UNIT_TEST_PICKS = [
  [0, 0],
  [1, 2],
  [2, 3],
  [3, 4],
  [3, 6],
] as const;

type ChoiceDirection = "to-indonesian" | "to-regional";

function isSameText(first: string, second: string) {
  return first.toLowerCase() === second.toLowerCase();
}

function uniqueIgnoringCase(items: string[]) {
  return items.filter(
    (item, index) =>
      items.findIndex((other) => isSameText(other, item)) === index,
  );
}

// Pilihan salah diambil berputar dari pool mulai startIndex, supaya hasilnya tetap dan tiap soal berbeda.
function pickWrongOptions(
  pool: string[],
  excluded: string[],
  startIndex: number,
) {
  const picked: string[] = [];

  for (
    let step = 0;
    step < pool.length && picked.length < WRONG_OPTION_COUNT;
    step += 1
  ) {
    const candidate = pool[(startIndex + step) % pool.length];
    const isTaken = [...excluded, ...picked].some((taken) =>
      isSameText(taken, candidate),
    );
    if (!isTaken) picked.push(candidate);
  }

  if (picked.length < WRONG_OPTION_COUNT) {
    throw new Error("Pool terlalu kecil untuk membuat pilihan jawaban.");
  }
  return picked;
}

function placeCorrectOption(
  correct: string,
  wrongOptions: string[],
  position: number,
) {
  const correctIndex = position % OPTION_COUNT;
  const options = [...wrongOptions];
  options.splice(correctIndex, 0, correct);

  return { options, correctIndex };
}

function buildMultipleChoice(
  id: string,
  direction: ChoiceDirection,
  [word, meaning]: WordSeed,
  unitWords: WordSeed[],
  position: number,
): Question {
  const asksMeaning = direction === "to-indonesian";
  const correct = asksMeaning ? meaning : word;
  const pool = unitWords.map(([poolWord, poolMeaning]) =>
    asksMeaning ? poolMeaning : poolWord,
  );
  const { options, correctIndex } = placeCorrectOption(
    correct,
    pickWrongOptions(pool, [correct], position),
    position,
  );

  return {
    id,
    type: "multiple_choice",
    prompt: asksMeaning ? word : meaning,
    payload: { direction, options },
    answer: { optionIndex: correctIndex },
  };
}

// Urutan abjad menghasilkan susunan acak yang tetap. Bila kebetulan sama dengan jawaban, digeser satu.
function scramble(words: string[]) {
  const sorted = [...words].sort();
  const isAlreadyInOrder = sorted.every((word, index) => word === words[index]);

  return isAlreadyInOrder ? [...words.slice(1), words[0]] : sorted;
}

function buildArrange(
  id: string,
  [sentence, translation]: SentenceSeed,
): Question {
  const words = sentence.split(" ");

  return {
    id,
    type: "arrange",
    prompt: translation,
    payload: { pieces: scramble(words) },
    answer: { words },
  };
}

function buildSpeak(
  id: string,
  [sentence, translation]: SentenceSeed,
): Question {
  return {
    id,
    type: "speak",
    prompt: sentence,
    payload: { translation },
    answer: null,
  };
}

function buildFillBlank(
  id: string,
  [sentence, translation, blank]: SentenceSeed,
  wordPool: string[],
  position: number,
): Question {
  const words = sentence.split(" ");
  const blankIndex = words.indexOf(blank);
  if (blankIndex === -1) {
    throw new Error(`Kata "${blank}" tidak ada di kalimat "${sentence}".`);
  }

  const { options, correctIndex } = placeCorrectOption(
    blank,
    pickWrongOptions(wordPool, words, position),
    position,
  );

  return {
    id,
    type: "fill_blank",
    prompt: translation,
    payload: {
      before: words.slice(0, blankIndex).join(" "),
      after: words.slice(blankIndex + 1).join(" "),
      options,
    },
    answer: { optionIndex: correctIndex },
  };
}

// Tujuh soal: dua arti kata, susun kata, isi kalimat, dua kata dari arti, lalu ucapkan kalimatnya. Lesson index menggeser posisi jawaban benar.
function buildLessonQuestions(
  lessonId: string,
  { words: [firstWord, secondWord], sentence }: LessonSeed,
  unitWords: WordSeed[],
  wordPool: string[],
  lessonIndex: number,
): Question[] {
  const idOf = (questionIndex: number) =>
    `${lessonId}-question-${questionIndex + 1}`;
  const positionOf = (questionIndex: number) => lessonIndex + questionIndex;

  return [
    buildMultipleChoice(
      idOf(0),
      "to-indonesian",
      firstWord,
      unitWords,
      positionOf(0),
    ),
    buildMultipleChoice(
      idOf(1),
      "to-indonesian",
      secondWord,
      unitWords,
      positionOf(1),
    ),
    buildArrange(idOf(2), sentence),
    buildFillBlank(idOf(3), sentence, wordPool, positionOf(3)),
    buildMultipleChoice(
      idOf(4),
      "to-regional",
      firstWord,
      unitWords,
      positionOf(4),
    ),
    buildMultipleChoice(
      idOf(5),
      "to-regional",
      secondWord,
      unitWords,
      positionOf(5),
    ),
    buildSpeak(idOf(6), sentence),
  ];
}

// Mengembalikan soal tiap pelajaran Unit, lalu soal Tes unit sebagai pelajaran terakhir.
export function buildUnitQuestions(
  unitSeed: UnitContentSeed,
  lessonIds: readonly string[],
): Question[][] {
  if (lessonIds.length !== unitSeed.length + 1) {
    throw new Error(
      "Unit harus punya satu pelajaran lebih banyak dari butir ajar, untuk Tes unit.",
    );
  }

  const unitWords = unitSeed.flatMap((lesson) => lesson.words);
  const wordPool = uniqueIgnoringCase(
    unitSeed.flatMap((lesson) => lesson.sentence[0].split(" ")),
  );
  const lessons = unitSeed.map((seed, lessonIndex) =>
    buildLessonQuestions(
      lessonIds[lessonIndex],
      seed,
      unitWords,
      wordPool,
      lessonIndex,
    ),
  );
  const testLessonId = lessonIds[unitSeed.length];
  const testQuestions = UNIT_TEST_PICKS.map(
    ([lessonIndex, questionIndex], position) => ({
      ...lessons[lessonIndex][questionIndex],
      id: `${testLessonId}-question-${position + 1}`,
    }),
  );

  return [...lessons, testQuestions];
}
