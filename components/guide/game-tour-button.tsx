import { Compass } from "lucide-react";
import { UI_TEXT } from "@/lib/ui-text";

type GameTourButtonProps = {
  onClick: () => void;
  className?: string;
  // Di header yang sempit (misalnya sesi Ruang Peran), layar HP hanya menampilkan ikon.
  isCompactOnMobile?: boolean;
};

export function GameTourButton({
  onClick,
  className = "",
  isCompactOnMobile = false,
}: GameTourButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={UI_TEXT.gameTour.replayHint}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-dashed border-border-deco bg-page px-3.5 text-xs font-extrabold text-primary transition-colors hover:border-primary hover:bg-highlight ${className}`}
    >
      <Compass aria-hidden="true" className="size-4 shrink-0" />
      <span className={isCompactOnMobile ? "max-sm:sr-only" : ""}>
        {UI_TEXT.gameTour.replay}
      </span>
    </button>
  );
}
