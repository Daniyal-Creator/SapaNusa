import {
  getHealthLevel,
  MAX_HEALTH,
  type HealthLevel,
} from "@/lib/game/health";

type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  fillClassName: string;
  /** Tinggi dan warna lintasan bar; bawaannya seperti bar XP. */
  trackClassName?: string;
};

export function ProgressBar({
  value,
  max,
  label,
  fillClassName,
  trackClassName = "h-3.5 bg-surface-strong",
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={`overflow-hidden rounded-full ${trackClassName}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ease-standard ${fillClassName}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

const GOLD_FILL_CLASSES = "bg-linear-to-r from-gold to-gold-light";

const HEALTH_FILL_CLASSES: Record<HealthLevel, string> = {
  high: "bg-success",
  medium: "bg-gold",
  low: "bg-danger",
};

type XpBarProps = {
  current: number;
  needed: number;
  label: string;
};

export function XpBar({ current, needed, label }: XpBarProps) {
  return (
    <ProgressBar
      value={current}
      max={needed}
      label={label}
      fillClassName={GOLD_FILL_CLASSES}
    />
  );
}

type LessonProgressBarProps = {
  /** Nomor soal yang sedang tampil; ruasnya ikut terisi. */
  questionNumber: number;
  answered: number;
  total: number;
  label: string;
};

/** Progres Pelajaran dengan satu ruas untuk tiap soal. */
export function LessonProgressBar({
  questionNumber,
  answered,
  total,
  label,
}: LessonProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={answered}
      aria-valuemin={0}
      aria-valuemax={total}
      className="flex gap-1 lg:gap-1.5"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-3 flex-1 rounded-full transition-colors duration-500 lg:h-4 ${index < questionNumber ? "bg-gold" : "bg-surface-strong"}`}
        />
      ))}
    </div>
  );
}

type HealthBarProps = {
  health: number;
  label: string;
};

export function HealthBar({ health, label }: HealthBarProps) {
  return (
    <ProgressBar
      value={health}
      max={MAX_HEALTH}
      label={label}
      fillClassName={HEALTH_FILL_CLASSES[getHealthLevel(health)]}
    />
  );
}
