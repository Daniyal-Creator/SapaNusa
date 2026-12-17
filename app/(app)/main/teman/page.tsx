import type { Metadata } from "next";
import { FriendsPanel } from "@/components/friends/friends-panel";
import { InviteCard } from "@/components/play-invite/invite-card";
import { listFriendRequests, listFriends } from "@/lib/db/friends";
import { getLearner } from "@/lib/db/learning";
import { listIncomingInvites } from "@/lib/db/play-invites";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

export const metadata: Metadata = {
  title: text.pageTitle,
};

export default async function FriendsPage() {
  const learner = await getLearner();
  const [friends, requests, invites] = await Promise.all([
    listFriends(learner.id),
    listFriendRequests(learner.id),
    listIncomingInvites(learner.id),
  ]);

  return (
    <main className="flex w-full flex-1 flex-col px-4 py-4 lg:py-6 lg:pr-6 lg:pl-sidebar-offset">
      <div className="mx-auto flex w-full max-w-content flex-col gap-5">
        <header>
          <h1 className="text-3xl lg:text-4xl">{text.pageTitle}</h1>
          <p className="text-sm text-muted">{text.pageSubtitle}</p>
        </header>
        {invites.length > 0 && (
          <section
            aria-label={text.invitesHeading}
            className="flex flex-col gap-3"
          >
            <h2 className="text-xl">{text.invitesHeading}</h2>
            <ul className="flex flex-col gap-2">
              {invites.map((card) => (
                <li key={card.id}>
                  <InviteCard card={card} viewerId={learner.id} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <FriendsPanel friends={friends} requests={requests} />
      </div>
    </main>
  );
}
