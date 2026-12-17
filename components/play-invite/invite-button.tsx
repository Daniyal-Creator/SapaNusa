"use client";

import { Send } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { inviteFriendsAction } from "@/app/(app)/main/teman/actions";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import type { PlayerCard } from "@/lib/db/player-cards";
import type { LanguageCode } from "@/lib/languages";
import { PRESET_MESSAGES } from "@/lib/play-invite-messages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.playInvite;

type InviteButtonProps = {
  roomCode: string;
  languageCode: LanguageCode;
  friends: PlayerCard[];
};

/** Tombol Ajak di Ruang Tunggu: memilih Teman dan Pesan Siap Pakai, lalu mengirim Ajakan Main. */
export function InviteButton({
  roomCode,
  languageCode,
  friends,
}: InviteButtonProps) {
  const messages = PRESET_MESSAGES[languageCode];
  const [isOpen, setIsOpen] = useState(false);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [messageId, setMessageId] = useState(messages[0].id);
  const [isPending, startTransition] = useTransition();
  const { message, showToast } = useToast();

  function toggleFriend(friendId: string) {
    setFriendIds((selected) =>
      selected.includes(friendId)
        ? selected.filter((id) => id !== friendId)
        : [...selected, friendId],
    );
  }

  function send(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const sentCount = await inviteFriendsAction({
        roomCode,
        friendIds,
        messageId,
      });
      if (sentCount === null) showToast(text.sendFailed);
      else showToast(sentCount === 0 ? text.nothingSent : text.sent(sentCount));
      if (sentCount) {
        setIsOpen(false);
        setFriendIds([]);
      }
    });
  }

  return (
    <>
      <Button
        variant="primary"
        className="min-h-11 px-4 text-sm"
        onClick={() => setIsOpen(true)}
      >
        <Send className="size-4" aria-hidden="true" />
        {text.invite}
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={text.dialogTitle}
        variant="sheet"
      >
        <form onSubmit={send} className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 font-heading font-extrabold">
              {text.friendsLegend}
            </legend>
            {friends.length === 0 ? (
              <p className="text-sm text-muted">{text.noFriends}</p>
            ) : (
              friends.map((friend) => (
                <label
                  key={friend.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-surface px-3 py-2"
                >
                  <input
                    type="checkbox"
                    checked={friendIds.includes(friend.id)}
                    onChange={() => toggleFriend(friend.id)}
                    className="size-5 accent-primary"
                  />
                  <ProfileAvatar
                    outfit={friend.nusaOutfit}
                    photoUrl={friend.photoUrl}
                    name={friend.nickname}
                    size="small"
                  />
                  <span className="font-bold">{friend.nickname}</span>
                </label>
              ))
            )}
          </fieldset>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 font-heading font-extrabold">
              {text.messageLegend}
            </legend>
            {messages.map((preset) => (
              <label
                key={preset.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-surface px-3 py-2"
              >
                <input
                  type="radio"
                  name="preset-message"
                  checked={messageId === preset.id}
                  onChange={() => setMessageId(preset.id)}
                  className="size-5 accent-primary"
                />
                <span lang={languageCode} className="font-bold">
                  {preset.text}
                </span>
              </label>
            ))}
          </fieldset>
          <Button type="submit" disabled={isPending || friendIds.length === 0}>
            {text.send}
          </Button>
        </form>
      </Dialog>
      <Toast message={message} />
    </>
  );
}
