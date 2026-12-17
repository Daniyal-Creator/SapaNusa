import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicProfileView } from "@/components/player/public-profile-view";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getFriendshipStates } from "@/lib/db/friends";
import { getLearner } from "@/lib/db/learning";
import { findPublicProfile } from "@/lib/db/public-profile";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { accountIdSchema } from "@/lib/player";
import { PROFILE_PATH } from "@/lib/profile-tabs";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.player;

export const metadata: Metadata = {
  title: UI_TEXT.nav.profile,
};

export default async function PublicProfilePage({
  params,
}: PageProps<"/profil/[id]">) {
  const [learner, { id }] = await Promise.all([getLearner(), params]);
  if (id === learner.id) redirect(PROFILE_PATH);

  const parsedId = accountIdSchema.safeParse(id);
  const profile = parsedId.success
    ? await findPublicProfile(parsedId.data)
    : null;
  if (!profile) {
    return (
      <StatusMessage
        mood="sad"
        title={text.notFoundTitle}
        description={text.notFoundDescription}
      >
        <Link href={LEADERBOARD_PATH} className={buttonClassName("primary")}>
          {text.backToLeaderboard}
        </Link>
      </StatusMessage>
    );
  }

  const friendships = await getFriendshipStates(learner.id, [profile.id]);
  return (
    <PublicProfileView profile={profile} friendship={friendships[profile.id]} />
  );
}
