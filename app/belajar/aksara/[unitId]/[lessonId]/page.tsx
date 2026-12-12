import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AksaraLessonScreen } from "@/components/aksara/aksara-lesson-screen";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { buildAksaraLesson } from "@/lib/aksara/build-lesson";
import { findAksaraLesson } from "@/lib/aksara/curriculum";
import { getMockAksaraUnits } from "@/lib/aksara/mock-progress";
import { buildAksaraBoardHref, buildAksaraPathHref } from "@/lib/aksara/routes";
import { buildLearningPath } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.aksara.lesson.pageTitle,
};

export default async function AksaraLessonPage({
  params,
}: PageProps<"/belajar/aksara/[unitId]/[lessonId]">) {
  const { unitId, lessonId } = await params;
  const located = findAksaraLesson(unitId, lessonId);
  const lesson = buildAksaraLesson(unitId, lessonId);
  if (!located || !lesson) notFound();

  const { script } = located;
  const { languageCode } = script;
  const pathLesson = buildLearningPath(getMockAksaraUnits(languageCode))
    .find(({ id }) => id === unitId)
    ?.lessons.find(({ id }) => id === lessonId);
  const backHref = buildAksaraPathHref(languageCode);

  if (pathLesson?.status === "locked") {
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
      languageCode={languageCode}
      scriptName={script.name}
      keyboardGroups={script.keyboardGroups}
      totalKeyCount={script.keys.length}
      lesson={lesson}
      backHref={backHref}
      boardHref={buildAksaraBoardHref(languageCode)}
    />
  );
}
