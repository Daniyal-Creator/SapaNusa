"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { MAX_ROOM_PLAYERS, ROOM_LIFETIME_MS } from "@/lib/game/room";
import { ROOM_CODE_LENGTH } from "@/lib/game/room-code";
import { UI_TEXT } from "@/lib/ui-text";

const guideText = UI_TEXT.play.join.guide;
const MS_PER_MINUTE = 60_000;
const ROOM_LIFETIME_MINUTES = Math.round(ROOM_LIFETIME_MS / MS_PER_MINUTE);

type RoomCodeGuideDialogProps = {
  open: boolean;
  onClose: () => void;
};

export function RoomCodeGuideDialog({
  open,
  onClose,
}: RoomCodeGuideDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={guideText.title}>
      <div className="flex flex-col gap-4 text-sm">
        <GuideStepList
          heading={guideText.createHeading}
          steps={guideText.createSteps}
        />
        <GuideStepList
          heading={guideText.joinHeading}
          steps={guideText.joinSteps}
        />

        <p className="flex items-start gap-2 rounded-2xl border border-border-deco/60 bg-surface px-3.5 py-2.5 text-xs font-semibold text-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            {guideText.rules(
              ROOM_CODE_LENGTH,
              MAX_ROOM_PLAYERS,
              ROOM_LIFETIME_MINUTES,
            )}
          </span>
        </p>

        <Button variant="primary" onClick={onClose} className="w-full">
          {guideText.understood}
        </Button>
      </div>
    </Dialog>
  );
}

type GuideStepListProps = {
  heading: string;
  steps: readonly string[];
};

function GuideStepList({ heading, steps }: GuideStepListProps) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-base text-heading">{heading}</h3>
      <ol className="flex flex-col gap-2">
        {steps.map((step, index) => (
          <li key={step} className="flex items-start gap-2.5 text-muted">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-highlight font-heading text-xs font-extrabold text-heading">
              {index + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
