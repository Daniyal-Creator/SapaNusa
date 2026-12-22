import { MapPin } from "lucide-react";
import {
  INTERACTIVE_OPTION_CLASSES,
  OPTION_STATE_CLASSES,
  type OptionState,
} from "@/components/ui/answer-option";
import type { ArenaClash } from "@/lib/game/demo-arena";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./demo-arena.module.css";

const text = UI_TEXT.demoDuel;

export function RegionBadge({ languageName }: { languageName: string }) {
  return (
    <p className="mx-auto flex w-fit items-center gap-2 rounded-full border-2 border-border-deco bg-card px-4 py-1.5 font-heading text-lg font-extrabold text-heading shadow-card">
      <MapPin aria-hidden className="size-5 fill-gold text-primary" />
      {text.arena.regionLabel(languageName)}
    </p>
  );
}

type RoundProgressProps = {
  current: number;
  total: number;
};

/** "Soal 1 dari 3" beserta satu ruas per soal; ruas yang sudah dilewati terisi. */
export function RoundProgress({ current, total }: RoundProgressProps) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <p className="text-sm font-bold text-heading">
        {text.roundCounter(current, total)}
      </p>
      <div
        role="progressbar"
        aria-label={text.arena.progressLabel}
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        className="flex gap-1.5"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={`h-2.5 w-12 rounded-full ${index < current ? "bg-primary-active" : "bg-surface-strong"}`}
          />
        ))}
      </div>
    </div>
  );
}

type ArenaAnswerOptionProps = {
  letter: string;
  text: string;
  state: OptionState;
  isInteractive: boolean;
  onSelect: () => void;
};

// aria-disabled, bukan disabled: fokus keyboard tetap di tombol saat soal berganti.
export function ArenaAnswerOption({
  letter,
  text: optionText,
  state,
  isInteractive,
  onSelect,
}: ArenaAnswerOptionProps) {
  return (
    <button
      type="button"
      aria-disabled={!isInteractive}
      aria-pressed={state === "selected" ? true : undefined}
      onClick={onSelect}
      className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left text-base font-extrabold wrap-break-word transition duration-100 ease-out md:min-h-16 md:text-xl ${OPTION_STATE_CLASSES[state]} ${isInteractive ? INTERACTIVE_OPTION_CLASSES : "cursor-default"}`}
    >
      <span
        aria-hidden
        className="flex size-8 shrink-0 md:size-9 items-center justify-center rounded-lg border-2 border-border-deco bg-highlight font-heading text-lg text-heading"
      >
        {letter}
      </span>
      <span className="min-w-0">{optionText}</span>
    </button>
  );
}

/** Bola api kartun yang terbang dari penyerang ke lawannya; hanya tampil saat panggung samping ada. */
export function ArenaProjectile({ clash }: { clash: ArenaClash }) {
  if (!clash.attacker) return null;
  const directionClass =
    clash.attacker === "player"
      ? styles.projectileFromPlayer
      : styles.projectileFromNusa;
  return (
    <span aria-hidden className="hidden lg:contents">
      <span className={styles.projectileLane}>
        <span className={`${styles.projectile} ${directionClass}`} />
      </span>
    </span>
  );
}
