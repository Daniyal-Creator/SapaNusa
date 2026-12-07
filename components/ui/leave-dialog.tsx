"use client";

import Link from "next/link";
import { Button, buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

type LeaveDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  warning: string;
  leaveLabel: string;
  keepLabel: string;
  leaveHref: string;
};

export function LeaveDialog({
  open,
  onClose,
  title,
  warning,
  leaveLabel,
  keepLabel,
  leaveHref,
}: LeaveDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p>{warning}</p>
      <div className="flex gap-3">
        <Link
          href={leaveHref}
          className={buttonClassName("secondary", "flex-1 px-4")}
        >
          {leaveLabel}
        </Link>
        <Button className="flex-2 px-4" onClick={onClose}>
          {keepLabel}
        </Button>
      </div>
    </Dialog>
  );
}
