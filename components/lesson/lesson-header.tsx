"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/button";
import { LeaveDialog } from "@/components/ui/leave-dialog";
import { MusicToggle } from "@/components/ui/music-toggle";
import { LessonProgressBar } from "@/components/ui/progress-bar";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson;

type LessonHeaderProps = {
  questionNumber: number;
  answered: number;
  correctCount: number;
  total: number;
  backHref: string;
};

export function LessonHeader({
  questionNumber,
  answered,
  correctCount,
  total,
  backHref,
}: LessonHeaderProps) {
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <div className="flex items-center gap-3 rounded-full border-2 border-border-deco bg-page py-1.5 pr-3 pl-1.5 lg:gap-5 lg:pr-4">
      <IconButton
        label={text.exit}
        className="size-11!"
        onClick={() => setIsLeaving(true)}
      >
        <X />
      </IconButton>
      <div className="flex-1">
        <LessonProgressBar
          questionNumber={questionNumber}
          answered={answered}
          total={total}
          label={text.progress}
        />
      </div>
      <span
        aria-label={text.correctCounterLabel(correctCount, total)}
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-tint px-2.5 py-1 text-xs font-extrabold text-success sm:text-sm"
      >
        <Check className="size-3.5 shrink-0 stroke-3" aria-hidden="true" />
        {text.correctCounter(correctCount)}
      </span>
      <MusicToggle className="size-11!" />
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
