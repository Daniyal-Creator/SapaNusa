import { useId, type CSSProperties, type ReactNode } from "react";
import { HealthBar } from "@/components/ui/progress-bar";
import { ATTACK_DAMAGE } from "@/lib/game/duel";
import type { GameTourTargetId } from "@/lib/game-tour";
import { UI_TEXT } from "@/lib/ui-text";
import { ArenaPlatform } from "./arena-platform";
import { Keris } from "./keris";

type PlayerSide = "self" | "opponent";

const SPARK_PATH = "M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z";
const PLATFORM_SIDES = { self: "left", opponent: "right" } as const;
// Arah percikan bintang saat keris mengenai maskot, dalam derajat.
const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

// Di HP lawan berada di atas dan pemain di bawah. Di desktop keduanya berdiri di tanah lapang
// pemandangan, saling berhadapan di pojok bawah: pemain di kiri, lawan di kanan.
const SIDE_CLASSES: Record<PlayerSide, string> = {
  opponent:
    "order-first border-b-[3px] bg-primary text-page lg:right-[3vw] xl:right-[6vw] lg:text-heading",
  self: "order-last border-t-[3px] bg-surface text-heading lg:left-[3vw] xl:left-[6vw]",
};

// Keris terbang ke arah lawan: vertikal di HP, mendatar di desktop. --keris-turn memutar keris
// (yang aslinya menghadap ke kanan) supaya ujungnya mengarah ke sasaran.
const ATTACK_TRAVEL_CLASSES: Record<PlayerSide, string> = {
  self: "[--attack-y:calc(-100dvh+11rem)] [--keris-turn:-90deg] lg:[--attack-x:calc(94vw-11rem)] lg:[--attack-y:0px] lg:[--keris-turn:0deg] xl:[--attack-x:calc(88vw-16rem)]",
  opponent:
    "[--attack-y:calc(100dvh-11rem)] [--keris-turn:90deg] lg:[--attack-x:calc(-94vw+11rem)] lg:[--attack-y:0px] lg:[--keris-turn:180deg] xl:[--attack-x:calc(-88vw+16rem)]",
};

// Maskot yang terkena terpental menjauhi penyerang.
const KNOCKBACK_CLASSES: Record<PlayerSide, string> = {
  self: "[--knock-x:-2.5rem] [--knock-turn:-8deg]",
  opponent: "[--knock-x:2.5rem] [--knock-turn:8deg]",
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
  /** Avatar kecil di layar HP. */
  avatar: ReactNode;
  /** Maskot besar yang berdiri di arena desktop; null sebelum layar lebar terdeteksi. */
  arenaMascot: ReactNode;
  isAttacking: boolean;
  isHit: boolean;
  tourTarget: GameTourTargetId;
  children?: ReactNode;
};

export function PlayerPanel({
  side,
  name,
  level,
  health,
  avatar,
  arenaMascot,
  isAttacking,
  isHit,
  tourTarget,
  children,
}: PlayerPanelProps) {
  const nameId = useId();

  return (
    <section
      aria-labelledby={nameId}
      data-guide-target={tourTarget}
      className={`relative flex items-center gap-3 border-border-deco px-4 py-3.5 lg:absolute lg:bottom-[3vh] lg:z-10 lg:w-44 lg:flex-col-reverse lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0 xl:w-64 ${SIDE_CLASSES[side]} ${isHit ? "max-lg:motion-safe:animate-hit" : ""}`}
    >
      <div className="shrink-0 lg:hidden">{avatar}</div>
      <ArenaPlatform side={PLATFORM_SIDES[side]} name={name} />
      <div
        className={`relative hidden w-full lg:block ${KNOCKBACK_CLASSES[side]} ${isHit ? "motion-safe:animate-knockback" : ""}`}
      >
        {arenaMascot}
        <span
          aria-hidden="true"
          className="absolute inset-x-[15%] -bottom-1 -z-10 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
        />
        {isHit && <ImpactSparks />}
      </div>
      <div className="flex w-full min-w-0 flex-1 flex-col gap-1.5 lg:flex-none lg:rounded-2xl lg:bg-card/90 lg:px-3.5 lg:py-2.5 lg:shadow-card">
        <div className="flex justify-between gap-2 text-sm font-bold lg:text-base">
          <p id={nameId} className="truncate">
            {UI_TEXT.duel.playerLabel(name, level)}
          </p>
          <span aria-hidden>{health}</span>
        </div>
        <HealthBar health={health} label={UI_TEXT.duel.healthLabel(name)} />
        {children}
      </div>
      {isHit && (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-1/2 right-6 z-20 font-heading text-3xl font-extrabold motion-reduce:hidden max-lg:motion-safe:animate-damage lg:top-1/3 lg:text-5xl lg:[-webkit-text-stroke:2px_var(--color-heading)] lg:motion-safe:animate-damage-late ${DAMAGE_COLOR_CLASSES[side]}`}
        >
          {UI_TEXT.duel.damage(ATTACK_DAMAGE)}
        </span>
      )}
      {isAttacking && (
        <Keris
          className={`pointer-events-none absolute top-1/2 left-1/2 z-20 -mt-4 -ml-8 h-8 w-16 drop-shadow-[0_3px_0_rgb(0_0_0/0.25)] motion-reduce:hidden max-lg:motion-safe:animate-attack lg:-ml-12 lg:h-12 lg:w-24 lg:motion-safe:animate-keris-flight ${ATTACK_TRAVEL_CLASSES[side]}`}
        />
      )}
    </section>
  );
}

// Percikan bintang yang memancar dari titik kena di dada maskot (desktop saja).
function ImpactSparks() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[45%] left-1/2 motion-reduce:hidden"
    >
      {SPARK_ANGLES.map((angle) => (
        <svg
          key={angle}
          viewBox="0 0 16 16"
          style={{ "--spark-angle": `${angle}deg` } as CSSProperties}
          className="absolute -top-3 -left-3 size-6 motion-safe:animate-spark-burst"
        >
          <path
            d={SPARK_PATH}
            strokeWidth=".6"
            className="fill-gold stroke-primary-active"
          />
        </svg>
      ))}
    </span>
  );
}
