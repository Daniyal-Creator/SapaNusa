import { describe, expect, it } from "vitest";
import { buildAksaraLesson } from "@/lib/aksara/build-lesson";
import {
  checkAksaraAnswer,
  EMPTY_AKSARA_DRAFT,
  isAksaraDraftReady,
} from "@/lib/aksara/check-answer";
import {
  AKSARA_SCRIPTS,
  getCollectedKeys,
  getLessonIdsThrough,
  listAksaraLessons,
} from "@/lib/aksara/curriculum";
import { getMockAksaraUnits } from "@/lib/aksara/mock-progress";
import { seededShuffle } from "@/lib/aksara/seeded-shuffle";
import type { WriteQuestion } from "@/lib/aksara/types";
import { parseLearningMode } from "@/lib/learning-mode";
import { OPTION_COUNT } from "@/lib/validators/question";

const LESSONS_PER_UNIT = 5;
const scripts = Object.values(AKSARA_SCRIPTS);

describe("kurikulum aksara", () => {
  it.each(scripts)(
    "$name: setiap unit punya 4 babak dan Tes Unit",
    (script) => {
      for (const unit of script.units) {
        expect(unit.lessons).toHaveLength(LESSONS_PER_UNIT);
      }
    },
  );

  it.each(scripts)("$name: id tombol tidak ada yang kembar", (script) => {
    const ids = script.keys.map((key) => key.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(scripts)(
    "$name: kata latihan hanya memakai aksara yang sudah dipelajari",
    (script) => {
      for (const { lessonId, lesson } of listAksaraLessons(script)) {
        const learnedIds = new Set(
          getCollectedKeys(script, getLessonIdsThrough(script, lessonId)).map(
            (key) => key.id,
          ),
        );
        for (const keyId of lesson.words.flatMap((word) =>
          word.syllables.flat(),
        )) {
          expect(learnedIds, `${lessonId} memakai ${keyId}`).toContain(keyId);
        }
      }
    },
  );
});

describe("buildAksaraLesson", () => {
  const everyLesson = scripts.flatMap((script) =>
    listAksaraLessons(script).map((entry) => ({ ...entry, script })),
  );

  it("setiap babak punya soal dengan kunci jawaban yang valid", () => {
    for (const { unitId, lessonId } of everyLesson) {
      const lesson = buildAksaraLesson(unitId, lessonId);
      expect(lesson?.questions.length, lessonId).toBeGreaterThan(0);

      for (const question of lesson?.questions ?? []) {
        if (question.type === "recognize" || question.type === "pick") {
          expect(question.options).toHaveLength(OPTION_COUNT);
          expect(new Set(question.options).size).toBe(OPTION_COUNT);
          expect(question.answerIndex).toBeGreaterThanOrEqual(0);
        }
        if (question.type === "arrange") {
          expect(question.pieces.join("")).not.toBe(question.answer);
        }
      }
    }
  });

  it("hasilnya sama setiap kali dipanggil agar server dan klien cocok", () => {
    const [{ unitId, lessonId }] = everyLesson;
    expect(buildAksaraLesson(unitId, lessonId)).toEqual(
      buildAksaraLesson(unitId, lessonId),
    );
  });

  it("keyboard babak memuat aksara baru babak itu", () => {
    for (const { unitId, lessonId } of everyLesson) {
      const lesson = buildAksaraLesson(unitId, lessonId);
      for (const introKey of lesson?.introKeys ?? []) {
        expect(lesson?.keyboardKeys).toContainEqual(introKey);
      }
    }
  });

  it("mengembalikan undefined untuk babak yang tidak ada", () => {
    expect(buildAksaraLesson("aksara-jv-unit-99", "x")).toBeUndefined();
  });
});

describe("checkAksaraAnswer", () => {
  const writeQuestion: WriteQuestion = {
    id: "tulis-ana",
    type: "write",
    latin: "ana",
    answer: "ꦲꦤ",
  };

  it("menerima tulisan yang benar dan mengabaikan spasi", () => {
    const draft = { ...EMPTY_AKSARA_DRAFT, typed: ["ꦲ", " ", "ꦤ"] };
    expect(checkAksaraAnswer(writeQuestion, draft)).toBe(true);
  });

  it("menolak tulisan yang urutannya salah", () => {
    const draft = { ...EMPTY_AKSARA_DRAFT, typed: ["ꦤ", "ꦲ"] };
    expect(checkAksaraAnswer(writeQuestion, draft)).toBe(false);
  });

  it("belum bisa diperiksa kalau isinya hanya spasi", () => {
    const draft = { ...EMPTY_AKSARA_DRAFT, typed: [" "] };
    expect(isAksaraDraftReady(writeQuestion, draft)).toBe(false);
  });
});

describe("data contoh progres aksara", () => {
  it("unit aksara bisa dipakai jalur belajar yang sama", () => {
    const units = getMockAksaraUnits("su");
    expect(units[0].id).toBe("aksara-su-unit-1");
    expect(units[0].lessons[0].id).toBe("aksara-su-unit-1-lesson-1");
  });
});

describe("seededShuffle", () => {
  it("tidak mengubah isi, hanya urutan", () => {
    const items = [1, 2, 3, 4, 5];
    expect([...seededShuffle(items, "seed")].sort()).toEqual(items);
  });
});

describe("parseLearningMode", () => {
  it("memakai kosakata untuk nilai yang tidak dikenal", () => {
    expect(parseLearningMode("aksara")).toBe("aksara");
    expect(parseLearningMode("lainnya")).toBe("kosakata");
    expect(parseLearningMode(undefined)).toBe("kosakata");
  });
});
