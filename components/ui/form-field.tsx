import { useId, type ReactNode } from "react";

export const INPUT_CLASSES =
  "min-h-12 w-full rounded-2xl border-[1.5px] border-border-deco bg-card px-3.5 text-heading transition-[border-color,box-shadow] placeholder:text-disabled focus:border-primary focus:shadow-[0_0_0_3px_var(--color-gold)] focus:outline-none aria-invalid:border-danger";

type FieldControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type FormFieldProps = {
  label: string;
  /** True bila judul lain di dekatnya sudah menjelaskan isian, jadi label hanya untuk pembaca layar. */
  isLabelHidden?: boolean;
  errors?: string[];
  /** Keterangan tetap di bawah isian, misalnya syarat kata sandi. Ikut dibacakan pembaca layar. */
  hint?: ReactNode;
  /** Menerima atribut aksesibilitas yang wajib dipasang pada input atau select. */
  children: (controlProps: FieldControlProps) => ReactNode;
};

export function FormField({
  label,
  isLabelHidden = false,
  errors,
  hint,
  children,
}: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const error = errors?.[0];
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={isLabelHidden ? "sr-only" : "text-sm font-bold"}
      >
        {label}
      </label>
      {children({
        id,
        "aria-invalid": !!error,
        "aria-describedby": describedBy || undefined,
      })}
      {hint && <div id={hintId}>{hint}</div>}
      {error && (
        <p id={errorId} className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
