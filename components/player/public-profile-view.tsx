import { Flame, MapPin } from "lucide-react";
import { LeaderboardBadge } from "@/components/leaderboard/leaderboard-badge";
import { LanguageProgress } from "@/components/learn/language-progress";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { ProfileBannerOrnament } from "@/components/profile/profile-banner-ornament";
import type { PublicProfile } from "@/lib/db/public-profile";
import type { FriendshipState } from "@/lib/friendship";
import { UI_TEXT } from "@/lib/ui-text";
import { FriendshipButton } from "./friendship-button";

const text = UI_TEXT.player;

type PublicProfileViewProps = {
  profile: PublicProfile;
  friendship: FriendshipState;
};

export function PublicProfileView({
  profile,
  friendship,
}: PublicProfileViewProps) {
  return (
    <main className="flex w-full flex-col gap-5 pb-6 lg:pl-sidebar-offset">
      <div className="lg:mx-auto lg:w-full lg:max-w-content lg:px-8">
        <header className="relative overflow-hidden rounded-b-[2rem] border-b-[3px] border-border-deco bg-primary text-page lg:mt-6 lg:rounded-[2rem] lg:border-[3px]">
          <ProfileBannerOrnament />
          <div className="relative mx-auto flex max-w-content items-center gap-4 px-5 py-5">
            <ProfileAvatar
              outfit={profile.nusaOutfit}
              photoUrl={profile.photoUrl}
              name={profile.nickname}
            />
            <div className="flex min-w-0 flex-col items-start gap-1.5">
              <h1 className="text-4xl leading-none break-words text-page">
                {profile.nickname}
              </h1>
              <p className="flex items-center gap-1 rounded-full border-[1.5px] border-gold/50 bg-page/15 px-2.5 py-1 text-xs font-bold">
                <MapPin className="size-3.5 text-gold" aria-hidden="true" />
                {profile.region}
              </p>
              <p className="flex items-center gap-1 text-sm font-extrabold text-gold">
                <Flame className="size-4 fill-gold" aria-hidden="true" />
                {UI_TEXT.streak(profile.streakDays)}
              </p>
            </div>
          </div>
        </header>
      </div>

      <div className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 lg:px-8">
        <FriendshipButton playerId={profile.id} initialState={friendship} />
        <section className="flex flex-col gap-3">
          <h2 className="text-xl">{text.languagesHeading}</h2>
          {profile.targetLanguages.length === 0 ? (
            <p className="text-sm text-muted">{text.noLanguages}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {profile.targetLanguages.map(({ code, xp }) => (
                <li key={code} className="card flex flex-col gap-2 p-3">
                  <LanguageProgress languageCode={code} xp={xp} />
                  <LeaderboardBadge topLanguageXp={xp} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
