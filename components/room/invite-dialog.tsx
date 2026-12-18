"use client";

import { Copy, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.room;

type InviteDialogProps = {
  open: boolean;
  onClose: () => void;
  roomCode: string;
  invitePath: string;
};

export function InviteDialog({
  open,
  onClose,
  roomCode,
  invitePath,
}: InviteDialogProps) {
  const { message, copy } = useClipboardCopy(text.copyFailed);

  return (
    <Dialog open={open} onClose={onClose} title={text.inviteTitle}>
      <p className="text-sm text-muted">{text.shareHint}</p>
      <p className="text-center font-heading text-4xl font-extrabold tracking-[0.2em]">
        {roomCode}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          variant="secondary"
          className="flex-1 px-4!"
          onClick={() => copy(roomCode, text.codeCopied)}
        >
          <Copy className="size-5" />
          {text.copyCode}
        </Button>
        <Button
          className="flex-1 px-4!"
          onClick={() =>
            copy(`${window.location.origin}${invitePath}`, text.linkCopied)
          }
        >
          <Link2 className="size-5" />
          {text.copyLink}
        </Button>
      </div>
      {/* Di dalam dialog supaya pesan tersalin tetap tampil di atas latar dialog. */}
      <Toast message={message} />
    </Dialog>
  );
}
