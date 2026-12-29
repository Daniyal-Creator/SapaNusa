"use client";

import { Eye, EyeOff } from "lucide-react";
import { type ReactNode, useState } from "react";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.auth;

type PasswordFieldProps = {
  name: "password" | "confirmPassword";
  label: string;
  placeholder: string;
  autoComplete: "new-password" | "current-password";
  errors?: string[];
  /** Syarat yang langsung diperbarui saat mengetik, misalnya panjang sandi atau sandi sudah sama. */
  hint?: ReactNode;
  onValueChange?: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
};

// Isian sandi dengan tombol mata untuk melihat sandi yang diketik.
export function PasswordField({
  name,
  label,
  placeholder,
  autoComplete,
  errors,
  hint,
  onValueChange,
  onFocus,
  onBlur,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <FormField label={label} errors={errors} hint={hint}>
      {(controlProps) => (
        <div className="relative">
          <input
            {...controlProps}
            name={name}
            type={isVisible ? "text" : "password"}
            autoComplete={autoComplete}
            placeholder={placeholder}
            onChange={(event) => onValueChange?.(event.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            className={`${INPUT_CLASSES} pr-13`}
          />
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={
              isVisible
                ? text.passwordVisibility.hide
                : text.passwordVisibility.show
            }
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-1 my-auto inline-flex size-11 items-center justify-center rounded-xl text-muted transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            {isVisible ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      )}
    </FormField>
  );
}
