import type { Metadata } from "next";
import { TutorScreen } from "@/components/tutor/tutor-screen";
import { getLearner } from "@/lib/db/learning";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getLevelProgress } from "@/lib/xp";

export const metadata: Metadata = {
  title: UI_TEXT.tutor.pageTitle,
};

export default async function TutorPage({
  searchParams,
}: PageProps<"/latihan-ai">) {
  const learner = await getLearner();
  const language = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );

  return (
    <TutorScreen
      key={language.code}
      languageCode={language.code}
      level={getLevelProgress(language.xp).level}
    />
  );
}
