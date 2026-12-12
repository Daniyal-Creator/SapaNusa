import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel;

type ScoreCardProps = {
  name: string;
  score: number;
  avatar: ReactNode;
  status?: string;
  isHighlighted?: boolean;
};

export function ScoreCard({
  name,
  score,
  avatar,
  status,
  isHighlighted = false,
}: ScoreCardProps) {
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2 rounded-2xl border-2 border-border-deco px-2.5 py-2 ${isHighlighted ? "bg-gold" : "bg-surface"}`}
    >
      {avatar}
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{name}</p>
        <p
          aria-label={text.scoreLabel(name, score)}
          className="font-heading text-2xl leading-none font-extrabold"
        >
          {score}
        </p>
        {status && (
          <p aria-live="polite" className="text-xs leading-tight text-muted">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}

export function MysteryAvatar() {
  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-heading bg-primary font-heading text-2xl font-extrabold text-gold"
    >
      ?
    </span>
  );
}
