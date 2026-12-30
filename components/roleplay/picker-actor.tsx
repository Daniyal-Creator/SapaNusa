import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood, NusaOutfit } from "@/components/nusa/rigs";
import type { StageSide } from "@/components/roleplay-session/stage-actor";

type PickerActorProps = {
  side: StageSide;
  name: string;
  outfit: NusaOutfit;
  mood: NusaMood;
  /** Apa yang sedang dipikirkan pemain ini, tampil sebagai gelembung di atas Nusa-nya. */
  bubble: string;
  /** Penanda kecil di papan nama, misalnya "Kamu". */
  tag?: string;
};

// Ekor gelembung mengarah ke Nusa pemiliknya; Nusa di kanan dibalik supaya keduanya saling berhadapan.
const SIDE_CLASSES: Record<StageSide, { bubble: string; mascot: string }> = {
  left: { bubble: "rounded-[18px_18px_18px_4px]", mascot: "" },
  right: { bubble: "rounded-[18px_18px_4px_18px]", mascot: "-scale-x-100" },
};

/** Satu pemain di layar pilih kartu: gelembung pikiran, Nusa berbaju adat, dan papan nama. */
export function PickerActor({
  side,
  name,
  outfit,
  mood,
  bubble,
  tag,
}: PickerActorProps) {
  const sideClasses = SIDE_CLASSES[side];

  return (
    <figure
      aria-label={name}
      className={`flex w-full max-w-60 min-w-0 flex-col ${side === "left" ? "items-start" : "items-end"} lg:items-center`}
    >
      <p
        key={bubble}
        aria-live="polite"
        className={`line-clamp-3 min-h-10 max-w-full border-2 border-card bg-card/95 px-3 py-2 text-xs font-bold text-heading shadow-[0_4px_0_var(--color-heading)] motion-safe:animate-speech-pop lg:px-4 lg:py-2.5 lg:text-sm ${sideClasses.bubble}`}
      >
        {bubble}
      </p>
      <div className="relative mt-2 w-24 sm:w-28 lg:w-44 xl:w-52">
        <div className={sideClasses.mascot}>
          <Nusa
            outfit={outfit}
            mood={mood}
            isInteractive={false}
            className="w-full"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-x-[18%] -bottom-1 -z-10 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
        />
      </div>
      <figcaption className="mt-2 flex max-w-full items-center gap-1.5 rounded-2xl border-2 border-card bg-card/95 px-2.5 py-1 text-heading shadow-[0_4px_0_var(--color-heading)] lg:px-3.5 lg:py-1.5">
        <b className="truncate text-xs font-extrabold lg:text-base">{name}</b>
        {tag && (
          <span className="shrink-0 rounded-full bg-gold px-2 text-[0.65rem] font-extrabold uppercase lg:text-xs">
            {tag}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
