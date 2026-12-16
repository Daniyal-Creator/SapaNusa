import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "cta" | "primary" | "secondary" | "gold" | "teal" | "plum";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

// Tanpa varian enabled: karena kelas ini juga dipakai <Link>; Tailwind menaruh disabled setelah hover dan active, jadi disabled tetap menang.
const PRESSABLE_CLASSES =
  "transition duration-100 ease-out active:translate-y-0.5 active:shadow-none disabled:translate-y-0 disabled:cursor-not-allowed";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  // Khusus satu aksi terpenting di halaman (mis. daftar di landing); jangan dipakai lebih dari satu per layar.
  cta: "bg-cta text-white shadow-cta hover:bg-cta-hover focus-visible:outline-heading active:bg-cta-dark",
  primary:
    "bg-primary text-page shadow-button hover:bg-gold hover:text-heading hover:shadow-button-hover active:bg-primary-active active:text-page disabled:bg-surface-strong disabled:text-disabled disabled:shadow-none",
  secondary:
    "border-2 border-accent-brown bg-surface text-primary hover:bg-highlight disabled:border-surface-strong disabled:bg-surface disabled:text-disabled",
  gold: "bg-gold text-heading shadow-button hover:bg-gold-light focus-visible:outline-heading active:bg-border-deco",
  teal: "bg-teal text-page shadow-[0_4px_0_var(--color-teal-dark)] hover:brightness-110 active:bg-teal-dark",
  plum: "bg-plum text-page shadow-[0_4px_0_var(--color-plum-dark)] hover:brightness-110 active:bg-plum-dark",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  className = "",
) {
  return `inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 font-bold ${PRESSABLE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`;
}

export function Button({ variant, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={buttonClassName(variant, className)}
      {...props}
    />
  );
}

export function IconButton({
  label,
  className = "",
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`inline-flex size-13 shrink-0 items-center justify-center rounded-full border-[2.5px] border-primary bg-page text-primary hover:bg-highlight disabled:bg-page ${PRESSABLE_CLASSES} ${className}`}
      {...props}
    />
  );
}
