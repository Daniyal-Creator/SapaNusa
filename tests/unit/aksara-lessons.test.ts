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
import { buildAksaraExplanation } from "@/lib/aksara/explanation";
import { buildAksaraUnits } from "@/lib/aksara/units";
import { seededShuffle } from "@/lib/aksara/seeded-shuffle";
import type { WriteQuestion } from "@/lib/aksara/types";
import { parseLearningMode } from "@/lib/learning-mode";
import { aksaraExplanationSchema } from "@/lib/validators/aksara-explanation";
import { OPTION_COUNT } from "@/lib/validators/question";

const LESSONS_PER_UNIT = 5;
// Glosarium: satu Pelajaran berisi 8 sampai 10 Soal.
const MAX_QUESTIONS_PER_LESSON = 10;
const scripts = Object.values(AKSARA_SCRIPTS);

describe("kurikulum aksara", () => {
  it.each(scripts)(
    "$name: setiap unit punya 4 Pelajaran Aksara dan Tes Unit",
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

  it("setiap Pelajaran Aksara punya soal dengan kunci jawaban yang valid", () => {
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

  it("setiap Pelajaran Aksara berisi paling banyak 10 Soal", () => {
    for (const { unitId, lessonId } of everyLesson) {
      expect(
        buildAksaraLesson(unitId, lessonId)?.questions.length,
        lessonId,
      ).toBeLessThanOrEqual(MAX_QUESTIONS_PER_LESSON);
    }
  });

  it("Pelajaran Aksara dengan 6 aksara baru tetap punya Soal kenali dan pilih untuk semua aksaranya", () => {
    // "ka sampai nya" memperkenalkan 6 aksara ngalagena.
    const lesson = buildAksaraLesson(
      "aksara-su-unit-2",
      "aksara-su-unit-2-lesson-1",
    );
    const glyphQuestions =
      lesson?.questions.filter(
        (question) => question.type === "recognize" || question.type === "pick",
      ) ?? [];
    const askedLatin = new Set(
      glyphQuestions.map((question) =>
        question.type === "pick"
          ? question.latin
          : AKSARA_SCRIPTS.su.keys.find((key) => key.display === question.glyph)
              ?.latin,
      ),
    );

    expect(glyphQuestions.some((question) => question.type === "pick")).toBe(
      true,
    );
    expect(askedLatin).toEqual(new Set(["ka", "ga", "nga", "ca", "ja", "nya"]));
  });

  it("hasilnya sama setiap kali dipanggil agar server dan klien cocok", () => {
    const [{ unitId, lessonId }] = everyLesson;
    expect(buildAksaraLesson(unitId, lessonId)).toEqual(
      buildAksaraLesson(unitId, lessonId),
    );
  });

  it("keyboard Pelajaran Aksara memuat aksara barunya", () => {
    for (const { unitId, lessonId } of everyLesson) {
      const lesson = buildAksaraLesson(unitId, lessonId);
      for (const introKey of lesson?.introKeys ?? []) {
        expect(lesson?.keyboardKeys).toContainEqual(introKey);
      }
    }
  });

  it("mengembalikan undefined untuk Pelajaran Aksara yang tidak ada", () => {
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

describe("Penjelasan aksara", () => {
  const everyLesson = scripts.flatMap((script) =>
    listAksaraLessons(script).map((entry) => ({ ...entry, script })),
  );
  const isUnitTest = (lessonId: string) =>
    lessonId.endsWith(`-lesson-${LESSONS_PER_UNIT}`);

  it("setiap Penjelasan yang ditulis lolos skema", () => {
    for (const { unitId, lessonId } of everyLesson) {
      const explanation = buildAksaraExplanation(unitId, lessonId);
      if (!explanation) continue;
      const parsed = aksaraExplanationSchema.safeParse(explanation);
      expect(parsed.error?.message, lessonId).toBeUndefined();
    }
  });

  it.each(scripts)(
    "$name: contoh kata hanya memakai Aksara Terkumpul sampai Pelajaran itu",
    (script) => {
      for (const { lessonId, lesson } of listAksaraLessons(script)) {
        const learnedIds = new Set(
          getCollectedKeys(script, getLessonIdsThrough(script, lessonId)).map(
            (key) => key.id,
          ),
        );
        for (const keyId of (lesson.explanation?.examples ?? []).flatMap(
          (word) => word.syllables.flat(),
        )) {
          expect(learnedIds, `${lessonId} memakai ${keyId}`).toContain(keyId);
        }
      }
    },
  );

  it("setiap Pelajaran Aksara selain Tes Unit punya Penjelasan", () => {
    for (const { unitId, lessonId } of everyLesson) {
      if (isUnitTest(lessonId)) continue;
      expect(buildAksaraExplanation(unitId, lessonId), lessonId).toBeDefined();
    }
  });

  // Pelajaran ini baru memperkenalkan bentuk yang jarang muncul di kata pendek, jadi cukup satu contoh kata.
  const LESSONS_WITH_ONE_EXAMPLE = new Set([
    "aksara-su-unit-3-lesson-4",
    "aksara-jv-unit-3-lesson-3",
    "aksara-jv-unit-4-lesson-1",
    "aksara-jv-unit-4-lesson-2",
    "aksara-jv-unit-4-lesson-3",
    "aksara-jv-unit-4-lesson-4",
  ]);

  it("Penjelasan punya minimal 2 contoh, kecuali Pelajaran yang dikecualikan", () => {
    for (const { unitId, lessonId } of everyLesson) {
      const exampleCount = buildAksaraExplanation(unitId, lessonId)?.examples
        .length;
      if (exampleCount === undefined) continue;
      expect(exampleCount, lessonId).toBeGreaterThanOrEqual(
        LESSONS_WITH_ONE_EXAMPLE.has(lessonId) ? 1 : 2,
      );
    }
  });

  it("menulis contoh kata dalam aksara", () => {
    const explanation = buildAksaraExplanation(
      "aksara-jv-unit-1",
      "aksara-jv-unit-1-lesson-1",
    );
    expect(explanation?.examples[0]).toEqual({
      latin: "ana",
      meaning: "ada",
      aksara: "ꦲꦤ",
    });
  });

  it("Tes Unit dan Pelajaran yang tidak dikenal tidak punya Penjelasan", () => {
    expect(
      buildAksaraExplanation("aksara-su-unit-1", "aksara-su-unit-1-lesson-5"),
    ).toBeUndefined();
    expect(buildAksaraExplanation("aksara-su-unit-9", "x")).toBeUndefined();
  });
});

describe("buildAksaraUnits", () => {
  const sundanese = AKSARA_SCRIPTS.su;

  it("tanpa progres, semua Pelajaran Aksara belum selesai", () => {
    const units = buildAksaraUnits(sundanese, new Set());
    const lessons = units.flatMap((unit) => unit.lessons);
    expect(lessons).toHaveLength(20);
    expect(lessons.every((lesson) => !lesson.isCompleted)).toBe(true);
  });

  it("menandai selesai hanya Pelajaran Aksara yang id-nya ada di progres", () => {
    const units = buildAksaraUnits(
      sundanese,
      new Set(["aksara-su-unit-1-lesson-1", "aksara-su-unit-1-lesson-2"]),
    );
    expect(units[0].lessons.map((lesson) => lesson.isCompleted)).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  it("mengabaikan progres kosakata dan progres aksara bahasa lain", () => {
    const units = buildAksaraUnits(
      sundanese,
      new Set(["su-unit-1-lesson-1", "aksara-jv-unit-1-lesson-1"]),
    );
    expect(units[0].lessons[0].isCompleted).toBe(false);
  });

  it("memakai id, urutan, dan judul dari materi", () => {
    const [firstUnit] = buildAksaraUnits(sundanese, new Set());
    expect(firstUnit).toMatchObject({
      id: "aksara-su-unit-1",
      languageCode: "su",
      order: 1,
      title: "Aksara Swara",
    });
    expect(firstUnit.lessons[0]).toMatchObject({
      id: "aksara-su-unit-1-lesson-1",
      order: 1,
      title: "a, i, u",
      xpReward: 20,
    });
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
