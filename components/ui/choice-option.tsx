import type { ReactNode } from "react";

type ChoiceOptionProps = {
  type: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
};

/** Satu pilihan berlabel dengan area ketuk minimal 44 px. */
export function ChoiceOption({
  type,
  name,
  checked,
  onChange,
  children,
}: ChoiceOptionProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-surface px-3 py-2 font-bold">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-5 accent-primary"
      />
      {children}
    </label>
  );
}

type ChoiceGroupProps = { legend: string; children: ReactNode };

export function ChoiceGroup({ legend, children }: ChoiceGroupProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-heading font-extrabold">{legend}</legend>
      {children}
    </fieldset>
  );
}
