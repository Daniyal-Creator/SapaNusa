import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AksaraLessonScreen } from "@/components/aksara/aksara-lesson-screen";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { buildAksaraBoardHref, buildAksaraPathHref } from "@/lib/aksara/routes";
import {
  getAksaraExplanation,
  getAksaraLesson,
  getAksaraUnits,
} from "@/lib/db/aksara";
import { getLearner } from "@/lib/db/learning";
import { buildLearningPath } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.aksara.lesson.pageTitle,
};

export default async function AksaraLessonPage({
  params,
}: PageProps<"/belajar/aksara/[unitId]/[lessonId]">) {
  const { unitId, lessonId } = await params;
  const content = await getAksaraLesson(unitId, lessonId);
  if (!content) notFound();

  const { script, lesson } = content;
  const { languageCode } = script;
  const learner = await getLearner();
  const targetLanguage = learner.targetLanguages.find(
    ({ code }) => code === languageCode,
  );
  const pathUnit = buildLearningPath(await getAksaraUnits(languageCode)).find(
    ({ id }) => id === unitId,
  );
  const pathLesson = pathUnit?.lessons.find(({ id }) => id === lessonId);
  if (!targetLanguage || !pathUnit || !pathLesson) notFound();

  const backHref = buildAksaraPathHref(languageCode);

  if (pathLesson.status === "locked") {
    return (
      <StatusMessage
        mood="think"
        title={UI_TEXT.lesson.lockedTitle}
        description={
          pathLesson.isUnitTest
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
    <AksaraLessonScreen
      unitId={unitId}
      lessonId={lessonId}
      lessonTitle={pathLesson.title}
      explanation={await getAksaraExplanation(unitId, lessonId)}
      startsWithIntroduction={!pathLesson.isCompleted}
      languageCode={languageCode}
      scriptName={script.name}
      keyboardGroups={script.keyboardGroups}
      totalKeyCount={script.keys.length}
      lesson={lesson}
      currentXp={targetLanguage.xp}
      learnerName={learner.nickname}
      unitTest={
        pathLesson.isUnitTest
          ? { unitOrder: pathUnit.order, unitTitle: pathUnit.title }
          : null
      }
      backHref={backHref}
      boardHref={buildAksaraBoardHref(languageCode)}
    />
  );
}
