"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/button";
import { LeaveDialog } from "@/components/ui/leave-dialog";
import { LessonProgressBar } from "@/components/ui/progress-bar";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson;

type LessonHeaderProps = {
  answered: number;
  total: number;
  backHref: string;
};

export function LessonHeader({ answered, total, backHref }: LessonHeaderProps) {
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <IconButton label={text.exit} onClick={() => setIsLeaving(true)}>
        <X />
      </IconButton>
      <div className="flex-1">
        <LessonProgressBar
          answered={answered}
          total={total}
          label={text.progress}
        />
      </div>
      <LeaveDialog
        open={isLeaving}
        onClose={() => setIsLeaving(false)}
        title={text.leave.title}
        warning={text.leave.warning}
        leaveLabel={text.leave.confirm}
        keepLabel={text.leave.keepLearning}
        leaveHref={backHref}
      />
    </div>
  );
}
