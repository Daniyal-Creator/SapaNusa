import { ChevronLeft, ChevronRight } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

const ARROW_CLASS =
  "pointer-events-auto size-11 border-2 shadow-card transition-opacity disabled:opacity-0 lg:size-12";

type UnitNavigatorProps = {
  unitCount: number;
  activeIndex: number;
  onGoToUnit: (index: number) => void;
};

/** Panah ke unit sebelum/berikutnya di kedua sisi unit. Di jalur tegak panahnya tetap di tengah layar selama unit digulir. */
export function UnitNavigator({
  unitCount,
  activeIndex,
  onGoToUnit,
}: UnitNavigatorProps) {
  return (
    <div className="pointer-events-none absolute inset-x-1.5 inset-y-0 z-50 lg:right-8 lg:left-sidebar-offset">
      <div className="sticky top-[calc(50dvh-1.375rem)] flex justify-between lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2">
        <IconButton
          label={text.previousUnit}
          disabled={activeIndex <= 0}
          onClick={() => onGoToUnit(activeIndex - 1)}
          className={ARROW_CLASS}
        >
          <ChevronLeft aria-hidden="true" className="size-5" />
        </IconButton>
        <IconButton
          label={text.nextUnit}
          disabled={activeIndex >= unitCount - 1}
          onClick={() => onGoToUnit(activeIndex + 1)}
          className={ARROW_CLASS}
        >
          <ChevronRight aria-hidden="true" className="size-5" />
        </IconButton>
      </div>
    </div>
  );
}
