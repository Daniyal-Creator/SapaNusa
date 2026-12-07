"use client";

import { useState } from "react";
import { LeaveDialog } from "@/components/ui/leave-dialog";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.duel.leave;

// Pertandingan terus berjalan selama dialog terbuka, seperti melawan pemain sungguhan.
export function LeaveMatch() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="min-h-11 self-start text-sm font-bold text-muted underline underline-offset-4 hover:text-heading"
      >
        {text.button}
      </button>
      <LeaveDialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={text.title}
        warning={text.warning}
        leaveLabel={text.confirm}
        keepLabel={text.keepPlaying}
        leaveHref="/main"
      />
    </>
  );
}
