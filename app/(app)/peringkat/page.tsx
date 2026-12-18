import type { Metadata } from "next";
import { LeaderboardPodium } from "@/components/leaderboard/leaderboard-podium";
import { LeaderboardRow } from "@/components/leaderboard/leaderboard-row";
import { LeaderboardScopeTabs } from "@/components/leaderboard/leaderboard-scope-tabs";
import { ViewerStanding } from "@/components/leaderboard/viewer-standing";
import { getFriendshipStates } from "@/lib/db/friends";
import { getLeaderboard } from "@/lib/db/leaderboard";
import { getLearner } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { parseLeaderboardScope, splitPodium } from "@/lib/leaderboard";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.leaderboard;

export const metadata: Metadata = {
  title: text.title,
};

export default async function LeaderboardPage({
  searchParams,
}: PageProps<"/peringkat">) {
  const learner = await getLearner();
  const scope = parseLeaderboardScope((await searchParams)[LANGUAGE_PARAM]);
  const [leaderboard, preferences] = await Promise.all([
    getLeaderboard(scope, learner.id),
    getPreferences(learner.id),
  ]);
  const { podium, rest } = splitPodium(leaderboard.entries);
  const friendships = await getFriendshipStates(
    learner.id,
    leaderboard.entries.map(({ userId }) => userId),
  );

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-4 lg:py-6 lg:pr-6 lg:pl-sidebar-offset">
      <div className="mx-auto flex w-full max-w-content flex-col gap-5">
        <header className="flex flex-col items-center gap-3 text-center">
          <div>
            <h1 className="text-3xl lg:text-4xl">{text.title}</h1>
            <p className="text-sm text-muted">{text.subtitle}</p>
          </div>
          <LeaderboardScopeTabs activeScope={scope} />
        </header>

        <LeaderboardPodium podium={podium} friendships={friendships} />

        {rest.length > 0 && (
          <ol
            aria-label={text.listLabel}
            className="flex flex-col overflow-hidden rounded-2xl border-2 border-border-deco shadow-card"
          >
            {rest.map((entry) => (
              <li key={entry.rank}>
                <LeaderboardRow
                  entry={entry}
                  friendship={friendships[entry.userId]}
                />
              </li>
            ))}
          </ol>
        )}

        <ViewerStanding
          viewer={leaderboard.viewer}
          outfit={preferences.nusaOutfit}
        />
      </div>
    </main>
  );
}
