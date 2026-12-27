"use client";

import { ChevronRight, Link2, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import {
  ProfileShareCard,
  type ProfileShareCardProps,
} from "@/components/share/profile-share-card";
import { ShareImageDialog } from "@/components/share/share-image-dialog";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import type { InvitedFriend } from "@/lib/db/invitations";
import { invitePath } from "@/lib/invitation";
import { publicProfilePath } from "@/lib/player";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.invitation;

/** Data profil pengundang yang digambar di kartu bagikan. */
export type InviterProfile = Omit<ProfileShareCardProps, "format" | "ref">;

type InviteFriendsProps = {
  inviteCode: string;
  inviter: InviterProfile;
  friends: InvitedFriend[];
};

export function InviteFriends({
  inviteCode,
  inviter,
  friends,
}: InviteFriendsProps) {
  const { message, copy } = useClipboardCopy(text.copyFailed);
  // Alamat lengkap butuh window, jadi baru dibuat saat dialog dibuka.
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const inviteUrl = () => `${window.location.origin}${invitePath(inviteCode)}`;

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
        <Button
          className="min-h-11 px-4 text-sm"
          onClick={() => setShareUrl(inviteUrl())}
        >
          <Share2 className="size-4" />
          {text.share}
        </Button>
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
              <li key={friend.id}>
                <Link
                  href={publicProfilePath(friend.id)}
                  aria-label={UI_TEXT.player.visitProfileOf(friend.nickname)}
                  className="-mx-1.5 flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-colors hover:bg-surface"
                >
                  <ProfileAvatar
                    outfit={friend.nusaOutfit}
                    photoUrl={friend.photoUrl}
                    name={friend.nickname}
                    size="small"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-bold">
                    {friend.nickname}
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Toast message={message} />
      <ShareImageDialog
        open={shareUrl !== null}
        onClose={() => setShareUrl(null)}
        title={text.shareDialogTitle}
        renderCard={(format, ref) => (
          <ProfileShareCard {...inviter} format={format} ref={ref} />
        )}
        getFileName={(format) => `sapanusa-profil-${format}.png`}
        shareUrl={shareUrl}
        nativeShare={
          shareUrl === null
            ? undefined
            : { text: text.shareText(inviter.name), url: shareUrl }
        }
      />
    </div>
  );
}
