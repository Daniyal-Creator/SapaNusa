import { Check, Keyboard, Mic } from "lucide-react";
import {
  PRACTICE_METHODS,
  type PracticeMethod,
} from "@/lib/tutor/practice-session";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.practice;
const METHOD_ICONS = { voice: Mic, text: Keyboard } as const;

type PracticeMethodPickerProps = {
  method: PracticeMethod;
  onMethodChange: (method: PracticeMethod) => void;
};

export function PracticeMethodPicker({
  method,
  onMethodChange,
}: PracticeMethodPickerProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 font-heading text-xl text-heading">
        {text.methodLabel}
      </legend>
      {PRACTICE_METHODS.map((option) => (
        <MethodOption
          key={option}
          method={option}
          checked={method === option}
          onSelect={() => onMethodChange(option)}
        />
      ))}
    </fieldset>
  );
}

type MethodOptionProps = {
  method: PracticeMethod;
  checked: boolean;
  onSelect: () => void;
};

function MethodOption({ method, checked, onSelect }: MethodOptionProps) {
  const Icon = METHOD_ICONS[method];
  return (
    <label className="group relative flex cursor-pointer items-center gap-4 overflow-hidden rounded-3xl border-2 border-border-deco bg-card p-4 shadow-card transition duration-200 ease-standard hover:border-primary has-checked:border-primary has-checked:bg-highlight has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary motion-safe:hover:-translate-y-0.5">
      <input
        type="radio"
        name="practice-method"
        value={method}
        checked={checked}
        onChange={onSelect}
        className="sr-only"
      />
      <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-surface-strong text-primary transition duration-200 group-has-checked:bg-primary group-has-checked:text-card motion-safe:group-hover:-rotate-6">
        <Icon className="size-7" />
      </span>
      <span className="relative flex flex-1 flex-col">
        <span className="font-heading text-lg leading-tight text-heading">
          {text.methods[method]}
        </span>
        <span className="text-sm text-muted">{text.methodHints[method]}</span>
      </span>
      <span className="relative grid size-7 shrink-0 place-items-center rounded-full border-2 border-border-deco bg-card text-card transition group-has-checked:border-primary group-has-checked:bg-primary">
        <Check className="size-4 opacity-0 group-has-checked:opacity-100" />
      </span>
    </label>
  );
}
