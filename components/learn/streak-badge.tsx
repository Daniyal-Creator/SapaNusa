import { Flame } from "lucide-react";
import { UI_TEXT } from "@/lib/ui-text";

export function StreakBadge({ days }: { days: number }) {
  return (
    <p className="flex items-center gap-1 font-heading text-lg font-extrabold text-primary">
      <Flame className="size-5 fill-gold" />
      {UI_TEXT.streak(days)}
    </p>
  );
}
