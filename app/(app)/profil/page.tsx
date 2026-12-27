import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";
import { listFriends } from "@/lib/db/friends";
import { getInviteCode, listInvitedFriends } from "@/lib/db/invitations";
import { getLearner } from "@/lib/db/learning";
import { getPlayHistory, getPreferences } from "@/lib/db/profile";
import { getProfilePicture } from "@/lib/db/profile-photo";
import { listSavedReports } from "@/lib/db/roleplay-reports";
import { parseProfileTab, PROFILE_TAB_PARAM } from "@/lib/profile-tabs";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.nav.profile,
};

export default async function ProfilePage({
  searchParams,
}: PageProps<"/profil">) {
  const learner = await getLearner();
  const [
    preferences,
    history,
    savedReports,
    picture,
    inviteCode,
    invitedFriends,
    friends,
    params,
  ] = await Promise.all([
    getPreferences(learner.id),
    getPlayHistory(learner.id),
    listSavedReports(learner.id),
    getProfilePicture(learner.id),
    getInviteCode(learner.id),
    listInvitedFriends(learner.id),
    listFriends(learner.id),
    searchParams,
  ]);
  const initialTab = parseProfileTab(params[PROFILE_TAB_PARAM]);

  return (
    <ProfileView
      learner={learner}
      preferences={preferences}
      history={history}
      savedReports={savedReports}
      initialTab={initialTab}
      picture={picture}
      inviteCode={inviteCode}
      invitedFriends={invitedFriends}
      friends={friends}
    />
  );
}
