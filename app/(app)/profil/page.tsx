import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";
import { getLearner } from "@/lib/db/learning";
import { getPlayHistory, getPreferences } from "@/lib/db/profile";
import { listSavedReports } from "@/lib/db/roleplay-reports";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.nav.profile,
};

export default async function ProfilePage() {
  const learner = await getLearner();
  const [preferences, history, savedReports] = await Promise.all([
    getPreferences(learner.id),
    getPlayHistory(learner.id),
    listSavedReports(learner.id),
  ]);

  return (
    <ProfileView
      learner={learner}
      preferences={preferences}
      history={history}
      savedReports={savedReports}
    />
  );
}
