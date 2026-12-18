"use client";

import { Ellipsis, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { FriendshipState } from "@/lib/friendship";
import { publicProfilePath, type PlayerIdentity } from "@/lib/player";
import { UI_TEXT } from "@/lib/ui-text";
import { FriendshipButton } from "./friendship-button";

const text = UI_TEXT.player;

type PlayerMenuProps = {
  player: PlayerIdentity;
  /** Keadaan pertemanan yang sudah dimuat; tanpa nilai, dibaca saat menu tampil. */
  friendship?: FriendshipState;
  /** Untuk baris yang sudah punya tombol pertemanan sendiri, misalnya di tab Teman. */
  hideFriendship?: boolean;
  className?: string;
};

/** Nama Akun lain yang membuka Menu Pemain lewat ketukan, tombol "⋯", atau klik kanan di desktop. */
export function PlayerMenu({
  player,
  friendship,
  hideFriendship = false,
  className = "",
}: PlayerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  function openFromContextMenu(event: MouseEvent) {
    event.preventDefault();
    setIsOpen(true);
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={text.menuLabel(player.nickname)}
        onClick={() => setIsOpen(true)}
        onContextMenu={openFromContextMenu}
        className={`inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-lg text-left hover:underline ${className}`}
      >
        <span className="truncate">{player.nickname}</span>
        <Ellipsis className="size-4 shrink-0 text-muted" aria-hidden="true" />
      </button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={player.nickname}
        variant="sheet"
      >
        <div className="flex flex-col gap-2">
          <Link
            href={publicProfilePath(player.id)}
            className={buttonClassName("secondary", "w-full")}
          >
            <UserRound className="size-5" aria-hidden="true" />
            {text.visitProfile}
          </Link>
          {!hideFriendship && isOpen && (
            <FriendshipButton playerId={player.id} initialState={friendship} />
          )}
        </div>
      </Dialog>
    </>
  );
}
