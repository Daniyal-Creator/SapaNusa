"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import { Chip } from "@/components/ui/chip";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import {
  addOtherLanguage,
  isOtherLanguageLimitReached,
  type AddOtherLanguageResult,
} from "@/lib/other-languages";
import { OTHER_REGIONAL_LANGUAGE_NAMES } from "@/lib/regions/regional-language-names";
import { UI_TEXT } from "@/lib/ui-text";
import {
  MAX_OTHER_LANGUAGES,
  type FluencyLevel,
  type OtherLanguage,
} from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.spoken;

type RejectionReason = Extract<AddOtherLanguageResult, { ok: false }>["reason"];

// Nama kosong cukup ditandai lewat tombol yang tidak aktif; batas jumlah punya pesannya sendiri di bawah.
const REJECTION_MESSAGES: Partial<Record<RejectionReason, string>> = {
  unknown: text.otherUnknown,
  duplicate: text.otherDuplicate,
};

type OtherLanguagesFieldProps = {
  languages: OtherLanguage[];
  defaultFluency: FluencyLevel;
  onChange: (languages: OtherLanguage[]) => void;
  onOpen: () => void;
};

export function OtherLanguagesField({
  languages,
  defaultFluency,
  onChange,
  onOpen,
}: OtherLanguagesFieldProps) {
  const fieldId = useId();
  const inputId = `${fieldId}-name`;
  const suggestionsId = `${fieldId}-suggestions`;
  const errorId = `${fieldId}-error`;
  const [isOpen, setIsOpen] = useState(languages.length > 0);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const isFull = isOtherLanguageLimitReached(languages);

  function toggle() {
    if (!isOpen) onOpen();
    setIsOpen(!isOpen);
  }

  function add() {
    const result = addOtherLanguage(languages, draft, defaultFluency);
    if (!result.ok) {
      setError(REJECTION_MESSAGES[result.reason] ?? null);
      return;
    }
    onChange(result.languages);
    setDraft("");
    setError(null);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-muted">{text.otherHeading}</p>
        <Chip
          selected={isOpen}
          aria-expanded={isOpen}
          aria-controls={fieldId}
          onClick={toggle}
        >
          {!isOpen && <Plus aria-hidden="true" className="size-4" />}
          {text.other}
        </Chip>
      </div>

      {isOpen && (
        <form
          id={fieldId}
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
          className="flex flex-col gap-1.5"
        >
          <label htmlFor={inputId} className="text-sm font-bold">
            {text.otherLabel}
          </label>
          <div className="flex gap-2">
            <input
              id={inputId}
              value={draft}
              disabled={isFull}
              list={suggestionsId}
              autoComplete="off"
              placeholder={text.otherPlaceholder}
              aria-invalid={error !== null}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setDraft(event.target.value);
                setError(null);
              }}
              className={INPUT_CLASSES}
            />
            <datalist id={suggestionsId}>
              {OTHER_REGIONAL_LANGUAGE_NAMES.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            <button
              type="submit"
              disabled={isFull || !draft.trim()}
              className="min-h-12 shrink-0 cursor-pointer rounded-2xl bg-primary px-4 font-bold text-page hover:bg-gold hover:text-heading disabled:cursor-not-allowed disabled:bg-surface-strong disabled:text-disabled"
            >
              {text.otherAdd}
            </button>
          </div>
          {error && (
            <p
              id={errorId}
              role="alert"
              className="text-sm font-bold text-danger"
            >
              {error}
            </p>
          )}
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
