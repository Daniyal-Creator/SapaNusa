import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

export type ResultTone = "correct" | "wrong";

const TONE_CLASSES: Record<
  ResultTone,
  { bar: string; badge: string; score: string; xp: string }
> = {
  correct: {
    bar: "border-success bg-success-tint",
    badge: "bg-success",
    score: "text-success",
    xp: "bg-page/75 text-success",
  },
  wrong: {
    bar: "border-danger bg-danger-tint",
    badge: "bg-danger",
    score: "text-danger",
    xp: "bg-page/75 text-primary",
  },
};

type FooterBarProps = {
  className: string;
  children: ReactNode;
};

// Panel bawah selebar konten: di HP bertumpuk dengan jarak bawah lebih lega agar tombol mudah dijangkau, di desktop pesan di kiri dan tombol di kanan.
function FooterBar({ className, children }: FooterBarProps) {
  return (
    <div
      data-result-bar
      className={`fixed inset-x-0 bottom-0 z-30 ${className}`}
    >
      <div className="mx-auto flex w-full max-w-content flex-col gap-3 px-4 pt-4 pb-[max(2rem,calc(env(safe-area-inset-bottom)+1.25rem))] lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-5">
        {children}
      </div>
    </div>
  );
}

type ResultPanelProps = {
  tone: ResultTone;
  title: string;
  description?: string;
  xpEarned?: number;
  score?: string;
  actionLabel: string;
  onAction: () => void;
};

export function ResultPanel({
  tone,
  title,
  description,
  xpEarned,
  score,
  actionLabel,
  onAction,
}: ResultPanelProps) {
  const toneClasses = TONE_CLASSES[tone];

  return (
    <FooterBar className={`border-t-[3px] ${toneClasses.bar}`}>
      <div role="status" className="flex items-center gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-full text-page ${toneClasses.badge}`}
        >
          {tone === "correct" ? (
            <Check className="size-6" />
          ) : (
            <X className="size-6" />
          )}
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-2xl leading-tight font-extrabold">
              {title}
            </p>
            {xpEarned !== undefined && xpEarned > 0 && (
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${toneClasses.xp}`}
              >
                {UI_TEXT.xpReward(xpEarned)}
              </span>
            )}
          </div>
          {description && <p className="text-sm">{description}</p>}
        </div>
        {score && (
          <p
            className={`font-heading text-2xl font-extrabold ${toneClasses.score}`}
          >
            {score}
          </p>
        )}
      </div>
      <Button
        autoFocus
        className="w-full lg:w-auto lg:px-12"
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </FooterBar>
  );
}
