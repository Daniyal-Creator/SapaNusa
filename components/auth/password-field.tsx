"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { UI_TEXT } from "@/lib/ui-text";
import {
  isPasswordLongEnough,
  MIN_PASSWORD_LENGTH,
} from "@/lib/validators/account";

const text = UI_TEXT.auth;

type PasswordFieldProps = {
  errors?: string[];
  /** Daftar menampilkan syarat panjang kata sandi yang langsung tercentang saat terpenuhi. */
  showsLengthRule: boolean;
  autoComplete: "new-password" | "current-password";
  onFocus: () => void;
  onBlur: () => void;
};

export function PasswordField({
  errors,
  showsLengthRule,
  autoComplete,
  onFocus,
  onBlur,
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [length, setLength] = useState(0);

  return (
    <FormField
      label={text.password}
      errors={errors}
      hint={showsLengthRule && <LengthRule length={length} />}
    >
      {(controlProps) => (
        <div className="relative">
          <input
            {...controlProps}
            name="password"
            type={isVisible ? "text" : "password"}
            autoComplete={autoComplete}
            placeholder={text.passwordPlaceholder}
            onChange={(event) => setLength(event.target.value.length)}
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

function LengthRule({ length }: { length: number }) {
  const isMet = isPasswordLongEnough(length);
  return (
    <p
      aria-live="polite"
      className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${isMet ? "text-success" : "text-muted"}`}
    >
      <span
        aria-hidden="true"
        className={`inline-flex size-5 items-center justify-center rounded-full border-2 transition-colors ${isMet ? "border-success bg-success text-page" : "border-border-deco"}`}
      >
        {isMet && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      {text.passwordRule.label(MIN_PASSWORD_LENGTH)}
      <span className="sr-only">
        {isMet ? text.passwordRule.met : text.passwordRule.unmet}
      </span>
      {!isMet && (
        <span aria-hidden="true" className="ml-auto text-xs tabular-nums">
          {text.passwordRule.progress(length, MIN_PASSWORD_LENGTH)}
        </span>
      )}
    </p>
  );
}
