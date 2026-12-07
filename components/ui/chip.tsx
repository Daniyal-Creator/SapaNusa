import { Check, Lock } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { UI_TEXT } from "@/lib/ui-text";

type ChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  selected?: boolean;
  locked?: boolean;
};

export function Chip({
  selected = false,
  locked = false,
  className = "",
  children,
  ...props
}: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={locked}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full bg-highlight px-4 text-sm font-bold text-heading transition duration-100 ease-out enabled:hover:bg-gold aria-pressed:bg-map-mid disabled:cursor-not-allowed disabled:bg-surface-strong disabled:text-muted ${className}`}
      {...props}
    >
      {selected && <Check className="size-4" />}
      {locked && <Lock className="size-4" />}
      {children}
      {locked && <span className="sr-only">, {UI_TEXT.locked}</span>}
    </button>
  );
}
