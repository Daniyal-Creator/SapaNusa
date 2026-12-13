import type { LanguageCode } from "@/lib/languages";

export type AksaraKeyGroup =
  "vowel" | "consonant" | "vowel-sign" | "final" | "pasangan" | "number";

/** Satu tombol di keyboard aksara sekaligus satu "kartu" di koleksi pengguna. */
export type AksaraKey = {
  id: string;
  group: AksaraKeyGroup;
  /** Teks Unicode yang disisipkan saat tombol ditekan. */
  insert: string;
  /** Bentuk yang tampil di tombol; tanda pelekat ditempel ke lingkaran putus-putus. */
  display: string;
  latin: string;
  /** Nama tradisional, misalnya "panghulu" atau "wulu". */
  name?: string;
};

/** Kata latihan, dipecah per suku kata agar bisa dipakai di soal susun. */
export type AksaraWord = {
  latin: string;
  meaning: string;
  /** Setiap suku kata berisi urutan id tombol yang membentuknya. */
  syllables: string[][];
};

/** Bacaan sebelum Kartu Kenalan. Contohnya ditulis sebagai id tombol agar bentuk aksaranya selalu cocok dengan keyboard. */
export type AksaraExplanationSeed = {
  text: string;
  examples: AksaraWord[];
  note?: string;
};

export type AksaraLessonSeed = {
  title: string;
  description: string;
  newKeyIds: string[];
  words: AksaraWord[];
  /** Tidak ada pada Tes Unit. */
  explanation?: AksaraExplanationSeed;
};

export type AksaraUnitSeed = {
  title: string;
  lessons: AksaraLessonSeed[];
};

export type AksaraScript = {
  languageCode: LanguageCode;
  name: string;
  keys: AksaraKey[];
  keyboardGroups: AksaraKeyGroup[];
  units: AksaraUnitSeed[];
};

export type RecognizeQuestion = {
  id: string;
  type: "recognize";
  glyph: string;
  options: string[];
  answerIndex: number;
};

export type PickGlyphQuestion = {
  id: string;
  type: "pick";
  latin: string;
  options: string[];
  answerIndex: number;
};

export type WriteQuestion = {
  id: string;
  type: "write";
  latin: string;
  meaning?: string;
  answer: string;
};

export type ArrangeAksaraQuestion = {
  id: string;
  type: "arrange";
  latin: string;
  meaning: string;
  pieces: string[];
  answer: string;
};

export type AksaraQuestion =
  RecognizeQuestion | PickGlyphQuestion | WriteQuestion | ArrangeAksaraQuestion;

export type AksaraQuestionType = AksaraQuestion["type"];

export type AksaraLesson = {
  introKeys: AksaraKey[];
  questions: AksaraQuestion[];
  /** Tombol yang boleh muncul di keyboard selama Pelajaran Aksara ini. */
  keyboardKeys: AksaraKey[];
};
