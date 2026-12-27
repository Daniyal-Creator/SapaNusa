"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFriendship } from "@/hooks/use-friendship";
import type { FriendshipAction, FriendshipState } from "@/lib/friendship";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

type FriendshipButtonProps = {
  playerId: string;
  /** Tanpa nilai, keadaan dibaca dari server saat tombol tampil, misalnya di layar hasil game. */
  initialState?: FriendshipState;
};

/** Tombol pertemanan yang mengikuti keadaan: Tambah Teman, Batalkan, Terima/Tolak, atau Hapus Teman. */
export function FriendshipButton({
  playerId,
  initialState,
}: FriendshipButtonProps) {
  const { state, hasFailed, isPending, run } = useFriendship({
    playerId,
    initialState,
  });

  function actionButton(action: FriendshipAction, label: string) {
    return (
      <Button
        variant={
          action === "send" || action === "accept" ? "primary" : "secondary"
        }
        disabled={isPending}
        onClick={() => run(action)}
        className="flex-1"
      >
        {label}
      </Button>
    );
  }

  if (!state || state === "self") return null;
  return (
    <div className="flex flex-col gap-2">
      {state !== "none" && state !== "incoming" && (
        <p className="flex items-center gap-1.5 text-sm font-bold text-muted">
          {state === "friends" && (
            <Check className="size-4" aria-hidden="true" />
          )}
          {state === "friends" ? text.isFriend : text.requestSent}
        </p>
      )}
      <div className="flex gap-2">
        {state === "none" && actionButton("send", text.add)}
        {state === "outgoing" && actionButton("cancel", text.cancel)}
        {state === "incoming" && actionButton("accept", text.accept)}
        {state === "incoming" && actionButton("reject", text.reject)}
        {state === "friends" && actionButton("remove", text.remove)}
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm text-danger">
          {text.actionFailed}
        </p>
      )}
    </div>
  );
}
