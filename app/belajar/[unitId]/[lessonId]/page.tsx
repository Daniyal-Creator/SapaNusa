import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonScreen } from "@/components/lesson/lesson-screen";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner, getUnit, getUnits } from "@/lib/db/learning";
import { getLessonExplanation } from "@/lib/db/lesson-explanations";
import { getLessonQuestions } from "@/lib/db/lessons";
import { buildLearningPath } from "@/lib/learning-path";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.lesson.pageTitle,
};

export default async function LessonPage({
  params,
}: PageProps<"/belajar/[unitId]/[lessonId]">) {
  const { unitId, lessonId } = await params;
  const unit = await getUnit(unitId);
  if (!unit) notFound();

  const learner = await getLearner();
  const targetLanguage = learner.targetLanguages.find(
    ({ code }) => code === unit.languageCode,
  );
  const path = buildLearningPath(await getUnits(unit.languageCode));
  const lesson = path
    .find(({ id }) => id === unit.id)
    ?.lessons.find(({ id }) => id === lessonId);
  const questions = await getLessonQuestions(lessonId);
  const explanation = await getLessonExplanation(lessonId);
  if (!targetLanguage || !lesson || !questions) notFound();

  const backHref = `/belajar?${LANGUAGE_PARAM}=${unit.languageCode}`;

  if (lesson.status === "locked") {
    return (
      <StatusMessage
        mood="think"
        title={UI_TEXT.lesson.lockedTitle}
        description={
          lesson.isUnitTest
            ? UI_TEXT.learn.lockedUnitTest
            : UI_TEXT.learn.lockedLesson
        }
      >
        <Link href={backHref} className={buttonClassName()}>
          {UI_TEXT.lesson.backToLearn}
        </Link>
      </StatusMessage>
    );
  }

  return (
    <LessonScreen
      unitId={unit.id}
      lessonId={lessonId}
      lessonTitle={lesson.title}
      explanation={explanation}
      // Pelajaran yang diulang langsung ke Soal; Penjelasannya tetap bisa dibuka lewat tautan.
      startsWithExplanation={
        lesson.status === "current" && explanation !== undefined
      }
      languageCode={unit.languageCode}
      questions={questions}
      currentXp={targetLanguage.xp}
      learnerName={learner.nickname}
      unitTest={
        lesson.isUnitTest
          ? { unitOrder: unit.order, unitTitle: unit.title }
          : null
      }
      backHref={backHref}
    />
  );
}
