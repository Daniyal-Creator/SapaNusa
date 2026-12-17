"use client";

import { Send } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import {
  inviteFriendsAction,
  inviteToBoardsAction,
} from "@/app/(app)/main/teman/actions";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { PresetMessageChoices } from "./preset-message-choices";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, ChoiceOption } from "@/components/ui/choice-option";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import type { PlayerCard } from "@/lib/db/player-cards";
import type { LanguageCode } from "@/lib/languages";
import { boardName, type BoardKey } from "@/lib/play-board";
import { defaultPresetMessageId } from "@/lib/play-invite-messages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.playInvite;

function toggle<T>(selected: T[], item: T): T[] {
  return selected.includes(item)
    ? selected.filter((value) => value !== item)
    : [...selected, item];
}

type InviteButtonProps = {
  roomCode: string;
  languageCode: LanguageCode;
  friends: PlayerCard[];
  /** Papan Ajakan yang boleh dituju dari Room ini. */
  boards: BoardKey[];
};

/** Tombol Ajak di Ruang Tunggu: memilih Teman dan Pesan Siap Pakai, lalu mengirim Ajakan Main. */
export function InviteButton({
  roomCode,
  languageCode,
  friends,
  boards,
}: InviteButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [boardKeys, setBoardKeys] = useState<BoardKey[]>([]);
  const [messageId, setMessageId] = useState(
    defaultPresetMessageId(languageCode),
  );
  const [isPending, startTransition] = useTransition();
  const { message, showToast } = useToast();

  async function sendToFriends(): Promise<string> {
    const sentCount = await inviteFriendsAction({
      roomCode,
      friendIds,
      messageId,
    });
    if (sentCount === null) return text.sendFailed;
    return sentCount === 0 ? text.nothingSent : text.sent(sentCount);
  }

  async function sendToBoards(): Promise<string[]> {
    const outcomes = await inviteToBoardsAction({
      roomCode,
      boardKeys,
      messageId,
    });
    if (!outcomes) return [text.sendFailed];
    return outcomes.map(({ boardKey, refusal }) =>
      refusal ? text.refusals[refusal] : text.sentToBoard(boardName(boardKey)),
    );
  }

  function send(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const messages = [
        ...(friendIds.length > 0 ? [await sendToFriends()] : []),
        ...(boardKeys.length > 0 ? await sendToBoards() : []),
      ];
      showToast(messages.join(" "));
      setIsOpen(false);
      setFriendIds([]);
      setBoardKeys([]);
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
          <ChoiceGroup legend={text.friendsLegend}>
            {friends.length === 0 ? (
              <p className="text-sm text-muted">{text.noFriends}</p>
            ) : (
              friends.map((friend) => (
                <ChoiceOption
                  key={friend.id}
                  type="checkbox"
                  checked={friendIds.includes(friend.id)}
                  onChange={() => setFriendIds(toggle(friendIds, friend.id))}
                >
                  <ProfileAvatar
                    outfit={friend.nusaOutfit}
                    photoUrl={friend.photoUrl}
                    name={friend.nickname}
                    size="small"
                  />
                  {friend.nickname}
                </ChoiceOption>
              ))
            )}
          </ChoiceGroup>
          <ChoiceGroup legend={text.boardsLegend}>
            {boards.map((boardKey) => (
              <ChoiceOption
                key={boardKey}
                type="checkbox"
                checked={boardKeys.includes(boardKey)}
                onChange={() => setBoardKeys(toggle(boardKeys, boardKey))}
              >
                {boardName(boardKey)}
              </ChoiceOption>
            ))}
          </ChoiceGroup>
          <PresetMessageChoices
            languageCode={languageCode}
            messageId={messageId}
            onChange={setMessageId}
          />
          <Button
            type="submit"
            disabled={
              isPending || (friendIds.length === 0 && boardKeys.length === 0)
            }
          >
            {text.send}
          </Button>
        </form>
      </Dialog>
      <Toast message={message} />
    </>
  );
}
