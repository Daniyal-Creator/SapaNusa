import { TUTOR_MODES, type TutorMode } from "@/lib/tutor/modes";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.tutor;

type ModePickerProps = {
  mode: TutorMode;
  onChange: (mode: TutorMode) => void;
  className?: string;
};

export function ModePicker({
  mode,
  onChange,
  className = "",
}: ModePickerProps) {
  return (
    <div
      role="group"
      aria-label={text.modesLabel}
      className={`flex gap-1.5 ${className}`}
    >
      {TUTOR_MODES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === mode}
          onClick={() => onChange(option)}
          className="min-h-11 flex-1 rounded-full border-[1.5px] border-border-deco bg-page px-2 text-xs font-bold text-primary transition-colors hover:bg-highlight aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-page sm:text-sm"
        >
          {text.modes[option]}
        </button>
      ))}
    </div>
  );
}
