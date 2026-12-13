import { OPTION_COUNT } from "@/lib/validators/question";
import {
  findAksaraLesson,
  getCollectedKeys,
  getKeysByIds,
  getLessonIdsThrough,
  spellSyllable,
  spellWord,
} from "./curriculum";
import { seededShuffle } from "./seeded-shuffle";
import type {
  AksaraKey,
  AksaraKeyGroup,
  AksaraLesson,
  AksaraQuestion,
  AksaraScript,
  AksaraWord,
  ArrangeAksaraQuestion,
  PickGlyphQuestion,
  RecognizeQuestion,
  WriteQuestion,
} from "./types";

// 6 Soal kenali dan pilih menyisakan tempat untuk 2 Soal tulis dan 2 Soal susun dalam batas 10 Soal per Pelajaran.
const MAX_GLYPH_QUESTIONS = 6;
const MAX_WRITE_QUESTIONS = 2;
const MAX_ARRANGE_QUESTIONS = 2;
const MAX_REVIEW_FOCUS_KEYS = 4;
const MIN_ARRANGE_SYLLABLES = 2;

// Tanda pelekat tidak ditulis sendirian, jadi soal menulis satu aksara hanya memakai aksara yang bisa berdiri sendiri.
const STANDALONE_GROUPS: AksaraKeyGroup[] = ["vowel", "consonant", "number"];

/** Menyusun kartu kenalan, soal, dan isi keyboard untuk satu Pelajaran Aksara. */
export function buildAksaraLesson(
  unitId: string,
  lessonId: string,
): AksaraLesson | undefined {
  const located = findAksaraLesson(unitId, lessonId);
  if (!located) return undefined;

  const { script, unit, lesson, lessonOrder } = located;
  const lessonsSoFar = unit.lessons.slice(0, lessonOrder);
  const introKeys = getKeysByIds(script, lesson.newKeyIds);
  const focusKeys =
    introKeys.length > 0
      ? introKeys
      : seededShuffle(
          getKeysByIds(
            script,
            lessonsSoFar.flatMap(({ newKeyIds }) => newKeyIds),
          ),
          lessonId,
        ).slice(0, MAX_REVIEW_FOCUS_KEYS);
  const words =
    lesson.words.length > 0
      ? lesson.words
      : lessonsSoFar.flatMap((entry) => entry.words);

  return {
    introKeys,
    keyboardKeys: getCollectedKeys(
      script,
      getLessonIdsThrough(script, lessonId),
    ),
    questions: [
      ...buildGlyphQuestions(script, focusKeys, lessonId),
      ...buildWriteQuestions(script, focusKeys, words, lessonId),
      ...buildArrangeQuestions(script, words, lessonId),
    ],
  };
}

// Separuh Soal kenali dari awal daftar dan separuh Soal pilih dari akhir daftar,
// agar Pelajaran dengan banyak aksara baru tetap memakai kedua jenis Soal untuk aksara yang berbeda.
function buildGlyphQuestions(
  script: AksaraScript,
  focusKeys: AksaraKey[],
  lessonId: string,
): AksaraQuestion[] {
  const recognizeQuestions = focusKeys.map((key) =>
    buildRecognizeQuestion(script, key, lessonId),
  );
  const pickQuestions = focusKeys
    .toReversed()
    .map((key) => buildPickQuestion(script, key, lessonId));
  const recognizeCount = Math.max(
    MAX_GLYPH_QUESTIONS / 2,
    MAX_GLYPH_QUESTIONS - pickQuestions.length,
  );
  return [
    ...recognizeQuestions.slice(0, recognizeCount),
    ...pickQuestions,
  ].slice(0, MAX_GLYPH_QUESTIONS);
}

function buildRecognizeQuestion(
  script: AksaraScript,
  key: AksaraKey,
  lessonId: string,
): RecognizeQuestion {
  const id = `${lessonId}-recognize-${key.id}`;
  const options = buildKeyOptions(script, key, id);
  return {
    id,
    type: "recognize",
    glyph: key.display,
    options: options.map((option) => option.latin),
    answerIndex: options.indexOf(key),
  };
}

function buildPickQuestion(
  script: AksaraScript,
  key: AksaraKey,
  lessonId: string,
): PickGlyphQuestion {
  const id = `${lessonId}-pick-${key.id}`;
  const options = buildKeyOptions(script, key, id);
  return {
    id,
    type: "pick",
    latin: key.latin,
    options: options.map((option) => option.display),
    answerIndex: options.indexOf(key),
  };
}

// Pengecoh diambil dari golongan yang sama dulu agar soal tidak terlalu mudah ditebak dari bentuknya.
function buildKeyOptions(
  script: AksaraScript,
  answerKey: AksaraKey,
  seed: string,
): AksaraKey[] {
  const others = script.keys.filter(
    (key) => key.id !== answerKey.id && key.latin !== answerKey.latin,
  );
  const sameGroup = others.filter((key) => key.group === answerKey.group);
  const otherGroups = others.filter((key) => key.group !== answerKey.group);
  const distractors = [
    ...seededShuffle(sameGroup, seed),
    ...seededShuffle(otherGroups, seed),
  ].slice(0, OPTION_COUNT - 1);
  return seededShuffle([answerKey, ...distractors], `${seed}-options`);
}

function buildWriteQuestions(
  script: AksaraScript,
  focusKeys: AksaraKey[],
  words: AksaraWord[],
  lessonId: string,
): WriteQuestion[] {
  if (words.length > 0) {
    return words.slice(0, MAX_WRITE_QUESTIONS).map((word) => ({
      id: `${lessonId}-write-${word.latin}`,
      type: "write",
      latin: word.latin,
      meaning: word.meaning,
      answer: spellWord(script, word),
    }));
  }

  return focusKeys
    .filter((key) => STANDALONE_GROUPS.includes(key.group))
    .slice(0, MAX_WRITE_QUESTIONS)
    .map((key) => ({
      id: `${lessonId}-write-${key.id}`,
      type: "write",
      latin: key.latin,
      answer: key.insert,
    }));
}

function buildArrangeQuestions(
  script: AksaraScript,
  words: AksaraWord[],
  lessonId: string,
): ArrangeAksaraQuestion[] {
  return words
    .filter((word) => word.syllables.length >= MIN_ARRANGE_SYLLABLES)
    .slice(0, MAX_ARRANGE_QUESTIONS)
    .map((word) => {
      const id = `${lessonId}-arrange-${word.latin}`;
      const syllables = word.syllables.map((keyIds) =>
        spellSyllable(script, keyIds),
      );
      return {
        id,
        type: "arrange",
        latin: word.latin,
        meaning: word.meaning,
        pieces: shuffleAwayFromAnswer(syllables, id),
        answer: syllables.join(""),
      };
    });
}

// Potongan yang kebetulan teracak ke urutan benar digeser satu langkah agar soal tetap perlu disusun.
function shuffleAwayFromAnswer(syllables: string[], seed: string) {
  const shuffled = seededShuffle(syllables, seed);
  if (shuffled.join("") !== syllables.join("")) return shuffled;
  return [...shuffled.slice(1), shuffled[0]];
}
