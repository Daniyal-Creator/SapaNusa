import { listBoardInvites } from "@/lib/db/play-invites";
import { boardName, type BoardKey } from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";
import { BoardListener } from "./board-listener";
import { CreateBoardInviteButton } from "./create-board-invite-button";
import { InviteCardList } from "./invite-card-list";

type BoardPanelProps = { boardKey: BoardKey; viewerId: string };

/** Kartu Ajakan terbaru di satu Papan Ajakan, diperbarui langsung lewat channel papan. */
export async function BoardPanel({ boardKey, viewerId }: BoardPanelProps) {
  const cards = await listBoardInvites(boardKey, viewerId);
  return (
    <>
      <BoardListener boardKey={boardKey} />
      <CreateBoardInviteButton boardKey={boardKey} />
      {cards.length === 0 ? (
        <p className="text-sm text-muted">{UI_TEXT.friends.boardEmpty}</p>
      ) : (
        <InviteCardList
          label={boardName(boardKey)}
          cards={cards}
          viewerId={viewerId}
        />
      )}
    </>
  );
}
