import { useId, type ReactNode } from "react";
import { HealthBar } from "@/components/ui/progress-bar";
import { ATTACK_DAMAGE } from "@/lib/game/duel";
import { UI_TEXT } from "@/lib/ui-text";

type PlayerSide = "self" | "opponent";

const SPARK_PATH = "M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z";

// Di HP lawan berada di atas dan pemain di bawah; di desktop keduanya berhadapan, pemain di kiri.
const SIDE_CLASSES: Record<PlayerSide, string> = {
  opponent: "order-first border-b-[3px] bg-primary text-page lg:order-last",
  self: "order-last border-t-[3px] bg-surface text-heading lg:order-first",
};

// Bintang terbang ke arah lawan: vertikal di HP, horizontal di desktop.
const ATTACK_TRAVEL_CLASSES: Record<PlayerSide, string> = {
  self: "[--attack-y:calc(-100dvh+11rem)] lg:[--attack-x:min(72vw,46rem)] lg:[--attack-y:0px]",
  opponent:
    "[--attack-y:calc(100dvh-11rem)] lg:[--attack-x:max(-72vw,-46rem)] lg:[--attack-y:0px]",
};

const SPARK_COLOR_CLASSES: Record<PlayerSide, string> = {
  self: "fill-gold stroke-primary-active",
  opponent: "fill-danger stroke-heading",
};

const DAMAGE_COLOR_CLASSES: Record<PlayerSide, string> = {
  self: "text-danger",
  opponent: "text-gold",
};

type PlayerPanelProps = {
  side: PlayerSide;
  name: string;
  level: number;
  health: number;
  avatar: ReactNode;
  isAttacking: boolean;
  isHit: boolean;
  children?: ReactNode;
};

export function PlayerPanel({
  side,
  name,
  level,
  health,
  avatar,
  isAttacking,
  isHit,
  children,
}: PlayerPanelProps) {
  const nameId = useId();

  return (
    <section
      aria-labelledby={nameId}
      className={`relative flex items-center gap-3 border-border-deco px-4 py-3.5 lg:flex-col lg:justify-center lg:gap-4 lg:rounded-3xl lg:border-[3px] lg:p-6 ${SIDE_CLASSES[side]} ${isHit ? "motion-safe:animate-hit" : ""}`}
    >
      {avatar}
      <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5 lg:flex-none">
        <div className="flex justify-between gap-2 text-sm font-bold lg:text-base">
          <p id={nameId}>{UI_TEXT.duel.playerLabel(name, level)}</p>
          <span aria-hidden>{health}</span>
        </div>
        <HealthBar health={health} label={UI_TEXT.duel.healthLabel(name)} />
        {children}
      </div>
      {isHit && (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-1/2 right-6 font-heading text-3xl font-extrabold motion-safe:animate-damage motion-reduce:hidden ${DAMAGE_COLOR_CLASSES[side]}`}
        >
          {UI_TEXT.duel.damage(ATTACK_DAMAGE)}
        </span>
      )}
      {isAttacking && (
        <svg
          viewBox="0 0 16 16"
          aria-hidden
          className={`pointer-events-none absolute top-1/2 left-1/2 z-10 -mt-5.5 -ml-5.5 size-11 motion-safe:animate-attack motion-reduce:hidden ${ATTACK_TRAVEL_CLASSES[side]}`}
        >
          <path
            d={SPARK_PATH}
            strokeWidth=".6"
            className={SPARK_COLOR_CLASSES[side]}
          />
        </svg>
      )}
    </section>
  );
}
