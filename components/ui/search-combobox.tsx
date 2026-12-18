import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect } from "react";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import { useCombobox } from "@/hooks/use-combobox";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { splitTextMatch } from "@/lib/text-match";

// Di layar HP keyboard menutup separuh layar, jadi kolom digeser ke atas
// supaya daftar hasil di bawahnya tetap kelihatan.
const SMALL_SCREEN_QUERY = "(max-width: 767px)";

function scrollFieldToTopOnSmallScreen(field: HTMLElement) {
  if (!window.matchMedia(SMALL_SCREEN_QUERY).matches) return;
  field.scrollIntoView({
    block: "start",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

type SearchComboboxProps = {
  /** Atribut dari FormField agar label dan pesan galat tetap terhubung. */
  controlProps: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  };
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  search: (options: readonly string[], query: string) => string[];
  findExact: (options: readonly string[], typed: string) => string | undefined;
  placeholder: string;
  disabled?: boolean;
  emptyText: (query: string) => string;
  resultCountText: (count: number) => string;
};

export function SearchCombobox({
  controlProps,
  options,
  value,
  onChange,
  search,
  findExact,
  placeholder,
  disabled = false,
  emptyText,
  resultCountText,
}: SearchComboboxProps) {
  const combobox = useCombobox({ options, value, onChange, search, findExact });
  const listboxId = `${controlProps.id}-listbox`;
  const optionId = (index: number) => `${controlProps.id}-option-${index}`;
  const activeOptionId =
    combobox.isOpen && combobox.activeIndex >= 0
      ? optionId(combobox.activeIndex)
      : undefined;

  useEffect(() => {
    if (!activeOptionId) return;
    document
      .getElementById(activeOptionId)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeOptionId]);

  return (
    <div className="relative">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-primary"
      />
      <input
        {...controlProps}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={combobox.isOpen}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        autoComplete="off"
        enterKeyHint="search"
        value={combobox.inputValue}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={(event) => {
          combobox.open();
          event.currentTarget.select();
          scrollFieldToTopOnSmallScreen(event.currentTarget);
        }}
        onClick={combobox.open}
        onBlur={combobox.commitTypedValue}
        onChange={(event) => combobox.type(event.target.value)}
        onKeyDown={combobox.handleKeyDown}
        className={`${INPUT_CLASSES} scroll-mt-6 pr-10 pl-10 disabled:cursor-not-allowed disabled:bg-surface disabled:text-disabled`}
      />
      <ChevronDown
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-primary transition-transform ${combobox.isOpen ? "rotate-180" : ""}`}
      />
      {combobox.isOpen && (
        <div className="absolute top-full right-0 left-0 z-30 mt-1.5 overflow-hidden rounded-2xl border-2 border-border-deco bg-page shadow-popup">
          <p aria-live="polite" className="sr-only">
            {resultCountText(combobox.results.length)}
          </p>
          {combobox.results.length > 0 ? (
            <ul
              id={listboxId}
              role="listbox"
              aria-labelledby={controlProps.id}
              className="max-h-[min(15rem,40svh)] overflow-y-auto overscroll-contain py-1"
            >
              {combobox.results.map((option, index) => (
                <SearchComboboxOption
                  key={option}
                  id={optionId(index)}
                  label={option}
                  query={combobox.searchQuery}
                  isActive={index === combobox.activeIndex}
                  isSelected={option === value}
                  onSelect={() => combobox.select(option)}
                />
              ))}
            </ul>
          ) : (
            <p
              id={listboxId}
              className="px-3.5 py-3 text-sm font-medium text-muted"
            >
              {emptyText(combobox.searchQuery)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

type SearchComboboxOptionProps = {
  id: string;
  label: string;
  query: string;
  isActive: boolean;
  isSelected: boolean;
  onSelect: () => void;
};

function SearchComboboxOption({
  id,
  label,
  query,
  isActive,
  isSelected,
  onSelect,
}: SearchComboboxOptionProps) {
  const textMatch = splitTextMatch(label, query);

  return (
    <li
      id={id}
      role="option"
      aria-selected={isSelected}
      // Mencegah input kehilangan fokus sebelum klik pilihan tercatat.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
      className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-heading transition-colors hover:bg-highlight ${isActive ? "bg-highlight" : ""}`}
    >
      <span className="min-w-0 truncate">
        {textMatch ? (
          <>
            {textMatch.before}
            <span className="font-extrabold text-primary">
              {textMatch.match}
            </span>
            {textMatch.after}
          </>
        ) : (
          label
        )}
      </span>
      {isSelected && (
        <Check aria-hidden="true" className="size-4 shrink-0 text-primary" />
      )}
    </li>
  );
}
