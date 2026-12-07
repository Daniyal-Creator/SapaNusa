import { Lock } from "lucide-react";
import type { ReactNode } from "react";

type GameCardTone = "dark" | "light";

const TONE_CLASSES: Record<
  GameCardTone,
  { card: string; body: string; badge: string }
> = {
  dark: {
    card: "bg-primary text-page shadow-button",
    body: "text-surface",
    badge: "bg-page/15",
  },
  light: {
    card: "bg-surface text-heading shadow-card",
    body: "text-muted",
    badge: "bg-surface-strong",
  },
};

type GameCardProps = {
  tone: GameCardTone;
  title: string;
  body: string;
  xpBadge: string;
  badge: string;
  illustration: ReactNode;
  /** Pesan syarat bila game masih terkunci; aksi disembunyikan. */
  lockedMessage: string | null;
  action: ReactNode;
};

export function GameCard({
  tone,
  title,
  body,
  xpBadge,
  badge,
  illustration,
  lockedMessage,
  action,
}: GameCardProps) {
  const toneClasses = TONE_CLASSES[tone];

  return (
    <article
      className={`flex flex-col gap-3 rounded-3xl border-[3px] border-border-deco p-4 ${toneClasses.card}`}
    >
      <div className="flex h-32 items-end justify-center gap-2">
        {illustration}
      </div>
      <h2 className="text-3xl">{title}</h2>
      <p className={`text-sm ${toneClasses.body}`}>{body}</p>
      <div className="flex flex-wrap gap-1.5 text-xs font-bold">
        <span className="rounded-full bg-gold px-2.5 py-1 font-extrabold text-heading">
          {xpBadge}
        </span>
        <span className={`rounded-full px-2.5 py-1 ${toneClasses.badge}`}>
          {badge}
        </span>
      </div>
      <div className="mt-auto pt-2">
        {lockedMessage ? (
          <p className="flex items-center gap-2 rounded-2xl bg-surface-strong px-3 py-2.5 text-sm font-bold text-muted">
            <Lock className="size-4 shrink-0" />
            {lockedMessage}
          </p>
        ) : (
          action
        )}
      </div>
    </article>
  );
}
