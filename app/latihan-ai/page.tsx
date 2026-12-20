import type { Metadata } from "next";
import { PracticeScreen } from "@/components/practice/practice-screen";
import { getLearner, getUnits } from "@/lib/db/learning";
import { getActiveTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { listPracticeTopics } from "@/lib/tutor/practice-topics";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.practice.pageTitle,
};

export default async function PracticePage({
  searchParams,
}: PageProps<"/latihan-ai">) {
  const learner = await getLearner();
  const language = getActiveTargetLanguage(
    learner,
    (await searchParams)[LANGUAGE_PARAM],
  );
  const topics = listPracticeTopics(await getUnits(language.code));

  return (
    <PracticeScreen
      key={language.code}
      languageCode={language.code}
      topics={topics}
    />
  );
}
