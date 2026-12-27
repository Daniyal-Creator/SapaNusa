import { useId, type CSSProperties, type ReactNode } from "react";
import { HealthBar } from "@/components/ui/progress-bar";
import { ATTACK_DAMAGE } from "@/lib/game/duel";
import type { GameTourTargetId } from "@/lib/game-tour";
import { UI_TEXT } from "@/lib/ui-text";
import { Keris } from "./keris";

type PlayerSide = "self" | "opponent";

const SPARK_PATH = "M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z";
// Arah percikan bintang saat keris mengenai maskot, dalam derajat.
const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

// Kedua maskot berdiri di tanah lapang pemandangan, saling berhadapan: pemain di kiri, lawan di kanan.
// Di HP keduanya berjajar di bawah kotak soal; di desktop berdiri di pojok bawah layar.
const SIDE_CLASSES: Record<PlayerSide, string> = {
  opponent: "lg:right-[6vw]",
  self: "lg:left-[6vw]",
};

// Desktop: keris dilempar mendatar ke lawan. --keris-turn memutar keris (aslinya menghadap ke kanan)
// supaya ujungnya mengarah ke sasaran.
const THROW_TRAVEL_CLASSES: Record<PlayerSide, string> = {
  self: "[--attack-x:calc(88vw-14rem)] [--keris-turn:0deg] xl:[--attack-x:calc(88vw-16rem)]",
  opponent:
    "[--attack-x:calc(-88vw+14rem)] [--keris-turn:180deg] xl:[--attack-x:calc(-88vw+16rem)]",
};

// HP: penyerang berlari sampai tepat di depan lawan. Jaraknya lebar panggung dikurangi kedua maskot,
// ditambah sedikit supaya keris menjangkau badan lawan (--duel-mascot-width diatur di panggung).
const MELEE_DASH_CLASSES: Record<PlayerSide, string> = {
  self: "[--dash-x:calc(100vw_-_1.5rem_-_var(--duel-mascot-width)_*_1.75)]",
  opponent: "[--dash-x:calc(var(--duel-mascot-width)_*_1.75_+_1.5rem_-_100vw)]",
};

// Keris di depan maskot yang tangannya menyatu dengan badan; milik lawan dicerminkan karena ia menghadap ke kiri.
const HELD_KERIS_CLASSES: Record<PlayerSide, string> = {
  self: "left-[58%]",
  opponent: "right-[58%] -scale-x-100",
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

function getMascotMotionClasses(isAttacking: boolean, isHit: boolean) {
  if (isHit)
    return "max-lg:motion-safe:animate-melee-knockback lg:motion-safe:animate-knockback";
  if (isAttacking) return "max-lg:motion-safe:animate-melee-dash";
  return "";
}

type PlayerPanelProps = {
  side: PlayerSide;
  name: string;
  level: number;
  health: number;
  /** Maskot yang berdiri di arena. */
  arenaMascot: ReactNode;
  isAttacking: boolean;
  isHit: boolean;
  /** Maskot bersendi mengayunkan keris di tangannya sendiri; yang lain memakai keris tempelan. */
  canSwingKeris: boolean;
  tourTarget: GameTourTargetId;
};

export function PlayerPanel({
  side,
  name,
  level,
  health,
  arenaMascot,
  isAttacking,
  isHit,
  canSwingKeris,
  tourTarget,
}: PlayerPanelProps) {
  const nameId = useId();

  return (
    <section
      aria-labelledby={nameId}
      data-guide-target={tourTarget}
      className={`relative flex w-(--duel-mascot-width) flex-col-reverse gap-2 lg:absolute lg:bottom-[5vh] lg:z-10 lg:w-56 lg:gap-3 xl:w-64 ${SIDE_CLASSES[side]} ${isAttacking ? "max-lg:z-20" : ""}`}
    >
      <div
        className={`relative w-full ${KNOCKBACK_CLASSES[side]} ${MELEE_DASH_CLASSES[side]} ${getMascotMotionClasses(isAttacking, isHit)}`}
      >
        {arenaMascot}
        <span
          aria-hidden="true"
          className="absolute inset-x-[15%] -bottom-1 -z-10 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
        />
        {isAttacking && !canSwingKeris && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-[42%] h-5 w-20 motion-reduce:hidden lg:hidden ${HELD_KERIS_CLASSES[side]}`}
          >
            <Keris className="size-full origin-[10%_50%] drop-shadow-[0_2px_0_rgb(0_0_0/0.25)] motion-safe:animate-melee-slash" />
          </span>
        )}
        {isHit && (
          <>
            <SlashTrail side={side} />
            <ImpactSparks />
          </>
        )}
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1 rounded-2xl bg-card/90 px-2.5 py-1.5 text-heading shadow-card lg:gap-1.5 lg:px-3.5 lg:py-2.5">
        <div className="flex justify-between gap-2 text-xs font-bold sm:text-sm lg:text-base">
          <p id={nameId} className="truncate">
            {UI_TEXT.duel.playerLabel(name, level)}
          </p>
          <span aria-hidden>{health}</span>
        </div>
        <HealthBar health={health} label={UI_TEXT.duel.healthLabel(name)} />
      </div>
      {isHit && (
        <span
          aria-hidden
          className={`pointer-events-none absolute top-1/4 left-1/2 z-20 -translate-x-1/2 font-heading text-4xl font-extrabold [-webkit-text-stroke:1.5px_var(--color-heading)] motion-reduce:hidden max-lg:motion-safe:animate-melee-damage lg:top-1/3 lg:text-5xl lg:[-webkit-text-stroke:2px_var(--color-heading)] lg:motion-safe:animate-damage-late ${DAMAGE_COLOR_CLASSES[side]}`}
        >
          {UI_TEXT.duel.damage(ATTACK_DAMAGE)}
        </span>
      )}
      {isAttacking && (
        <Keris
          className={`pointer-events-none absolute top-1/2 left-1/2 z-20 -mt-4 -ml-12 hidden h-12 w-24 drop-shadow-[0_3px_0_rgb(0_0_0/0.25)] motion-reduce:hidden lg:block lg:motion-safe:animate-keris-flight ${THROW_TRAVEL_CLASSES[side]}`}
        />
      )}
    </section>
  );
}

// Jejak tebasan keris yang melengkung di badan maskot yang terkena (HP saja).
function SlashTrail({ side }: { side: PlayerSide }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-[5%] top-[20%] w-[90%] motion-reduce:hidden lg:hidden ${side === "self" ? "-scale-x-100" : ""}`}
    >
      <path
        d="M18 12Q78 22 84 86"
        pathLength={1}
        fill="none"
        strokeLinecap="round"
        strokeWidth="9"
        className="stroke-white [stroke-dasharray:1] motion-safe:animate-slash-trail"
      />
    </svg>
  );
}

// Percikan bintang yang memancar dari titik kena di dada maskot.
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
          className="absolute -top-3 -left-3 size-6 max-lg:motion-safe:animate-melee-spark-burst lg:motion-safe:animate-spark-burst"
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
