import { Lock } from "lucide-react";
import type { ReactNode } from "react";

type GameCardAccent = "gold" | "teal" | "plum";

// Warna bingkai mengikuti warna tombol kartu agar tiap mode mudah dibedakan sekilas.
const ACCENT_BORDER_CLASSES: Record<GameCardAccent, string> = {
  gold: "border-gold",
  teal: "border-teal",
  plum: "border-plum",
};

type GameCardProps = {
  accent: GameCardAccent;
  title: string;
  body: string;
  detail: string;
  /** Lencana hadiah XP di pojok kanan atas ilustrasi; kosong bila mode tidak memberi XP tetap. */
  xpBadge?: string;
  illustration: ReactNode;
  /** Pesan syarat bila game masih terkunci; aksi disembunyikan. */
  lockedMessage: string | null;
  action: ReactNode;
};

export function GameCard({
  accent,
  title,
  body,
  detail,
  xpBadge,
  illustration,
  lockedMessage,
  action,
}: GameCardProps) {
  return (
    <article
      className={`flex flex-col overflow-hidden rounded-3xl border-[3px] ${ACCENT_BORDER_CLASSES[accent]} bg-card shadow-card transition duration-200 ease-standard focus-within:border-primary motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-popup`}
    >
      <div className="relative h-44 shrink-0 overflow-hidden border-b-2 border-border-deco/60 lg:h-[clamp(9rem,24vh,15rem)]">
        {illustration}
        {xpBadge && (
          <span className="absolute top-3 right-3 rounded-full border-2 border-heading bg-gold px-2.5 py-0.5 font-heading text-sm font-extrabold text-heading shadow-button">
            {xpBadge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="text-2xl leading-tight">{title}</h3>
        <p className="text-sm font-semibold text-heading">{body}</p>
        <p className="text-sm text-muted">{detail}</p>
        <div className="mt-auto pt-3">
          {lockedMessage ? (
            <p className="flex min-h-13 items-center gap-2 rounded-2xl bg-surface-strong px-3 py-2.5 text-sm font-bold text-muted">
              <Lock className="size-4 shrink-0" />
              {lockedMessage}
            </p>
          ) : (
            action
          )}
        </div>
      </div>
    </article>
  );
}
