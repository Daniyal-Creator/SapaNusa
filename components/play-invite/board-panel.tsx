import { MessageCircleDashed } from "lucide-react";
import { listBoardInvites } from "@/lib/db/play-invites";
import { boardName, type BoardKey } from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";
import { BoardListener } from "./board-listener";
import { ChatFeed } from "./chat-feed";
import { CreateBoardInviteButton } from "./create-board-invite-button";

const text = UI_TEXT.playInvite;

type BoardPanelProps = { boardKey: BoardKey; viewerId: string };

/** Papan Ajakan sebagai ruang chat: Kartu Ajakan bergulir ke bawah, dan bilah Buat Ajakan di tempat kolom ketik. */
export async function BoardPanel({ boardKey, viewerId }: BoardPanelProps) {
  const newestFirst = await listBoardInvites(boardKey, viewerId);
  const cards = newestFirst.toReversed();

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border-2 border-border-deco bg-card shadow-card">
      <BoardListener boardKey={boardKey} />
      {cards.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
          <MessageCircleDashed
            className="size-10 text-disabled"
            aria-hidden="true"
          />
          <p className="font-heading font-extrabold text-heading">
            {text.boardEmptyTitle}
          </p>
          <p className="max-w-xs text-sm text-muted">
            {UI_TEXT.friends.boardEmpty}
          </p>
        </div>
      ) : (
        <ChatFeed
          label={boardName(boardKey)}
          cards={cards}
          viewerId={viewerId}
        />
      )}
      <div className="flex flex-col gap-1.5 border-t-2 border-border-deco/60 bg-surface px-4 py-3">
        <CreateBoardInviteButton boardKey={boardKey} />
        <p className="text-center text-xs text-muted">{text.composerHint}</p>
      </div>
    </div>
  );
}
