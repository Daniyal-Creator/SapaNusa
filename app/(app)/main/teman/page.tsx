import type { Metadata } from "next";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { LanguageGroupPanel } from "@/components/friends/language-group-panel";
import { BoardPanel } from "@/components/play-invite/board-panel";
import { InviteCardList } from "@/components/play-invite/invite-card-list";
import { LinkTabs } from "@/components/ui/link-tabs";
import { listFriendRequests, listFriends } from "@/lib/db/friends";
import { listLanguageGroups } from "@/lib/db/language-groups";
import { getLearner } from "@/lib/db/learning";
import { listIncomingInvites } from "@/lib/db/play-invites";
import {
  FRIENDS_TAB_PARAM,
  FRIENDS_TABS,
  friendsTabHref,
  GLOBAL_BOARD,
  parseFriendsTab,
  pickLanguageGroup,
} from "@/lib/play-board";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

export const metadata: Metadata = {
  title: text.pageTitle,
};

async function FriendsTabContent({ learnerId }: { learnerId: string }) {
  const [friends, requests, invites] = await Promise.all([
    listFriends(learnerId),
    listFriendRequests(learnerId),
    listIncomingInvites(learnerId),
  ]);
  return (
    <>
      {invites.length > 0 && (
        <section
          aria-label={text.invitesHeading}
          className="flex flex-col gap-3"
        >
          <h2 className="text-xl">{text.invitesHeading}</h2>
          <InviteCardList
            label={text.invitesHeading}
            cards={invites}
            viewerId={learnerId}
          />
        </section>
      )}
      <FriendsPanel friends={friends} requests={requests} />
    </>
  );
}

async function GroupTabContent({
  learnerId,
  requestedLanguage,
}: {
  learnerId: string;
  requestedLanguage: string | undefined;
}) {
  const groups = await listLanguageGroups(learnerId);
  const languageCode = pickLanguageGroup(
    requestedLanguage,
    groups
      .filter(({ isMember }) => isMember)
      .map((group) => group.languageCode),
  );
  const selected = groups.find((group) => group.languageCode === languageCode);
  if (!selected) return null;
  return (
    <LanguageGroupPanel groups={groups} selected={selected}>
      <BoardPanel boardKey={languageCode} viewerId={learnerId} />
    </LanguageGroupPanel>
  );
}

export default async function FriendsPage({
  searchParams,
}: PageProps<"/main/teman">) {
  const [learner, params] = await Promise.all([getLearner(), searchParams]);
  const tab = parseFriendsTab(params[FRIENDS_TAB_PARAM]);
  const requestedLanguage = params[LANGUAGE_PARAM];

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-4 lg:py-6 lg:pr-6 lg:pl-sidebar-offset">
      <div className="mx-auto flex w-full max-w-content flex-col gap-5">
        <header className="flex flex-col gap-3">
          <div>
            <h1 className="text-3xl lg:text-4xl">{text.pageTitle}</h1>
            <p className="text-sm text-muted">{text.pageSubtitle}</p>
          </div>
          <LinkTabs
            label={text.tabsLabel}
            activeKey={tab}
            tabs={FRIENDS_TABS.map((key) => ({
              key,
              href: friendsTabHref(key),
              label: text.tabs[key],
            }))}
          />
        </header>
        {tab === "teman" && <FriendsTabContent learnerId={learner.id} />}
        {tab === "global" && (
          <section
            aria-label={text.globalTitle}
            className="flex flex-col gap-3"
          >
            <div>
              <h2 className="text-xl">{text.globalTitle}</h2>
              <p className="text-sm text-muted">{text.globalHint}</p>
            </div>
            <BoardPanel boardKey={GLOBAL_BOARD} viewerId={learner.id} />
          </section>
        )}
        {tab === "grup" && (
          <GroupTabContent
            learnerId={learner.id}
            requestedLanguage={
              Array.isArray(requestedLanguage)
                ? requestedLanguage[0]
                : requestedLanguage
            }
          />
        )}
      </div>
    </main>
  );
}
