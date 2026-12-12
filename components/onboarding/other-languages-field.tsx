"use client";

import { Plus } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Chip } from "@/components/ui/chip";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import {
  addOtherLanguage,
  isOtherLanguageLimitReached,
} from "@/lib/other-languages";
import { UI_TEXT } from "@/lib/ui-text";
import {
  MAX_OTHER_LANGUAGES,
  type FluencyLevel,
  type OtherLanguage,
} from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.spoken;

type OtherLanguagesFieldProps = {
  languages: OtherLanguage[];
  defaultFluency: FluencyLevel;
  onChange: (languages: OtherLanguage[]) => void;
  /** Kartu bahasa yang sudah ada di daftar; tombol Lainnya ditaruh di ujungnya. */
  children: ReactNode;
};

export function OtherLanguagesField({
  languages,
  defaultFluency,
  onChange,
  children,
}: OtherLanguagesFieldProps) {
  const inputId = useId();
  const [isOpen, setIsOpen] = useState(languages.length > 0);
  const [draft, setDraft] = useState("");
  const isFull = isOtherLanguageLimitReached(languages);

  function add() {
    onChange(addOtherLanguage(languages, draft, defaultFluency));
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label={text.languagesLabel}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {children}
        <Chip
          selected={isOpen}
          aria-expanded={isOpen}
          aria-controls={inputId}
          onClick={() => setIsOpen(!isOpen)}
          className="min-h-16 justify-center rounded-2xl"
        >
          {!isOpen && <Plus className="size-4" />}
          {text.other}
        </Chip>
      </div>

      {isOpen && (
        <form
          id={inputId}
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
          className="flex flex-col gap-1.5"
        >
          <label htmlFor={`${inputId}-name`} className="text-sm font-bold">
            {text.otherLabel}
          </label>
          <div className="flex gap-2">
            <input
              id={`${inputId}-name`}
              value={draft}
              disabled={isFull}
              placeholder={text.otherPlaceholder}
              onChange={(event) => setDraft(event.target.value)}
              className={INPUT_CLASSES}
            />
            <button
              type="submit"
              disabled={isFull || !draft.trim()}
              className="min-h-12 shrink-0 cursor-pointer rounded-2xl bg-primary px-4 font-bold text-page hover:bg-gold hover:text-heading disabled:cursor-not-allowed disabled:bg-surface-strong disabled:text-disabled"
            >
              {text.otherAdd}
            </button>
          </div>
          {isFull && (
            <p className="text-sm font-semibold text-muted">
              {text.otherLimit(MAX_OTHER_LANGUAGES)}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
