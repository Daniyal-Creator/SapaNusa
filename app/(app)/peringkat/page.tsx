import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { LeaderboardPodium } from "@/components/leaderboard/leaderboard-podium";
import { LeaderboardRow } from "@/components/leaderboard/leaderboard-row";
import { LeaderboardScopeTabs } from "@/components/leaderboard/leaderboard-scope-tabs";
import { ScrollMoreHint } from "@/components/leaderboard/scroll-more-hint";
import { ViewerStanding } from "@/components/leaderboard/viewer-standing";
import { getFriendshipStates } from "@/lib/db/friends";
import { getLeaderboard } from "@/lib/db/leaderboard";
import { getLearner } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { parseLeaderboardScope, splitPodium } from "@/lib/leaderboard";
import { getPodiumRowDelayMs } from "@/lib/leaderboard-podium";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.leaderboard;

const RANK_LIST_ID = "peringkat-lanjutan";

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
    <main className="flex w-full flex-1 flex-col px-4 py-4 lg:py-6 lg:pr-6 lg:pl-sidebar-offset short-desktop:py-4">
      <div className="mx-auto flex w-full max-w-content flex-col gap-5 sm:gap-6 short-desktop:gap-4">
        <LeaderboardPodium
          key={scope}
          podium={podium}
          friendships={friendships}
        />

        {/* Podium tampil paling atas; judul & saringan bahasa sejajar di bawahnya. */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl lg:text-3xl compact-desktop:text-2xl">
            {text.title}
          </h1>
          <LeaderboardScopeTabs activeScope={scope} />
        </div>

        {rest.length > 0 && (
          <div
            id={RANK_LIST_ID}
            className="scroll-mt-4 overflow-hidden rounded-3xl border-2 border-border-deco bg-card shadow-card"
          >
            <div aria-hidden="true" className="ornament-tumpal opacity-60" />
            <ol
              key={scope}
              aria-label={text.listLabel}
              className="flex flex-col divide-y divide-border-deco/35"
            >
              {rest.map((entry, index) => (
                <li
                  key={entry.rank}
                  className="motion-safe:animate-podium-row-in"
                  style={
                    {
                      animationDelay: `${getPodiumRowDelayMs(index)}ms`,
                    } as CSSProperties
                  }
                >
                  <LeaderboardRow
                    entry={entry}
                    friendship={friendships[entry.userId]}
                  />
                </li>
              ))}
            </ol>
          </div>
        )}

        {rest.length > 0 && <ScrollMoreHint targetId={RANK_LIST_ID} />}

        <ViewerStanding
          viewer={leaderboard.viewer}
          outfit={preferences.nusaOutfit}
        />
      </div>
    </main>
  );
}
