import { X } from "lucide-react";
import { UI_TEXT } from "@/lib/ui-text";
import { FLUENCY_LEVELS, type FluencyLevel } from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.spoken;

type FluencyPickerProps = {
  languageName: string;
  value: FluencyLevel;
  onChange: (fluency: FluencyLevel) => void;
  /** Hanya untuk bahasa Lainnya, karena tidak punya chip untuk melepasnya. */
  onRemove?: () => void;
};

export function FluencyPicker({
  languageName,
  value,
  onChange,
  onRemove,
}: FluencyPickerProps) {
  return (
    <fieldset className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[1.5px] border-border-deco bg-card px-4 py-3">
      <legend className="sr-only">{text.fluencyLabel(languageName)}</legend>
      <span className="flex items-center gap-1">
        {onRemove && (
          <button
            type="button"
            aria-label={text.otherRemove(languageName)}
            onClick={onRemove}
            className="-ml-2 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-highlight hover:text-heading"
          >
            <X className="size-4" />
          </button>
        )}
        <span
          aria-hidden="true"
          className="font-heading text-lg font-extrabold"
        >
          {languageName}
        </span>
      </span>
      <div className="flex rounded-full bg-surface-strong p-1">
        {FLUENCY_LEVELS.map((level) => (
          <label
            key={level}
            className="flex min-h-11 cursor-pointer items-center rounded-full px-3.5 text-sm font-bold text-primary has-checked:bg-primary has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-gold"
          >
            <input
              type="radio"
              name={`fluency-${languageName}`}
              value={level}
              checked={value === level}
              onChange={() => onChange(level)}
              className="sr-only"
            />
            {text.fluency[level]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
