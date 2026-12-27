import type { PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

type UnitPaginationProps = {
  units: PathUnit[];
  activeIndex: number;
  onGoToUnit: (index: number) => void;
  className?: string;
};

/** Titik pagination untuk jalur tegak, menempel di atas navigasi bawah selama unit digulir. */
export function UnitPagination({
  units,
  activeIndex,
  onGoToUnit,
  className = "",
}: UnitPaginationProps) {
  return (
    <nav aria-label={text.unitsHeading} className={className}>
      <ol className="flex items-center rounded-full border border-border-deco/60 bg-page/90 px-1.5 shadow-[0_2px_6px_rgb(75_32_2/0.12)] backdrop-blur-[2px]">
        {units.map((unit, index) => {
          const isActive = index === activeIndex;
          return (
            <li key={unit.id} className="flex">
              <button
                type="button"
                aria-label={text.goToUnit(
                  unit.order,
                  unit.title,
                  text.unitStatus[unit.status],
                )}
                aria-current={isActive ? "true" : undefined}
                onClick={() => onGoToUnit(index)}
                className="grid h-7 min-w-6 cursor-pointer place-items-center rounded-full px-1"
              >
                <span
                  className={`h-2 rounded-full transition-[width,background-color] duration-300 ease-standard ${isActive ? "w-5 bg-primary" : "w-2 bg-border-deco"}`}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
