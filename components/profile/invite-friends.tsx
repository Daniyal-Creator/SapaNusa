"use client";

import { Link2, Share2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import type { InvitedFriend } from "@/lib/db/invitations";
import { invitePath } from "@/lib/invitation";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.invitation;

const subscribeToNothing = () => () => {};

// Web Share hanya ada di sebagian browser; server selalu menganggapnya tidak ada agar hidrasi cocok.
function useCanShare(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => "share" in navigator,
    () => false,
  );
}

type InviteFriendsProps = {
  inviteCode: string;
  inviterName: string;
  friends: InvitedFriend[];
};

export function InviteFriends({
  inviteCode,
  inviterName,
  friends,
}: InviteFriendsProps) {
  const { message, copy } = useClipboardCopy(text.copyFailed);
  const canShare = useCanShare();
  const inviteUrl = () => `${window.location.origin}${invitePath(inviteCode)}`;

  async function share() {
    try {
      await navigator.share({
        text: text.shareText(inviterName),
        url: inviteUrl(),
      });
    } catch {
      // Menutup lembar bagikan juga dilaporkan sebagai galat; tombol Salin link tetap tersedia.
    }
  }

  return (
    <div className="card flex flex-col gap-3 p-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="min-h-11 px-4 text-sm"
          onClick={() => copy(inviteUrl(), text.linkCopied)}
        >
          <Link2 className="size-4" />
          {text.copyLink}
        </Button>
        {canShare && (
          <Button className="min-h-11 px-4 text-sm" onClick={share}>
            <Share2 className="size-4" />
            {text.share}
          </Button>
        )}
      </div>
      {friends.length === 0 ? (
        <p className="text-sm text-muted">{text.friendsEmpty}</p>
      ) : (
        <>
          <p className="text-sm font-bold">
            {text.friendCount(friends.length)}
          </p>
          <ul className="flex flex-col gap-2">
            {friends.map((friend) => (
              <li key={friend.id} className="flex items-center gap-2.5">
                <ProfileAvatar
                  outfit={friend.nusaOutfit}
                  photoUrl={friend.photoUrl}
                  name={friend.nickname}
                  size="small"
                />
                <span className="text-sm font-bold">{friend.nickname}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Toast message={message} />
    </div>
  );
}
