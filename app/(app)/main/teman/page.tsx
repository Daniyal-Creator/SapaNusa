import type { Metadata } from "next";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { listFriendRequests, listFriends } from "@/lib/db/friends";
import { getLearner } from "@/lib/db/learning";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

export const metadata: Metadata = {
  title: text.pageTitle,
};

export default async function FriendsPage() {
  const learner = await getLearner();
  const [friends, requests] = await Promise.all([
    listFriends(learner.id),
    listFriendRequests(learner.id),
  ]);

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-4 lg:py-6 lg:pr-6 lg:pl-sidebar-offset">
      <div className="mx-auto flex w-full max-w-content flex-col gap-5">
        <header>
          <h1 className="text-3xl lg:text-4xl">{text.pageTitle}</h1>
          <p className="text-sm text-muted">{text.pageSubtitle}</p>
        </header>
        <FriendsPanel friends={friends} requests={requests} />
      </div>
    </main>
  );
}
