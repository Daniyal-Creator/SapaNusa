import { ChevronDown, X } from "lucide-react";
import { useId } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import { FLUENCY_LEVELS, type FluencyLevel } from "@/lib/validators/onboarding";

const text = UI_TEXT.onboarding.spoken;

export type FluencyItem = {
  /** Kunci unik: kode bahasa, atau nama untuk bahasa Lainnya. */
  key: string;
  languageName: string;
  fluency: FluencyLevel;
  onChange: (fluency: FluencyLevel) => void;
  /** Hanya untuk bahasa Lainnya, karena tidak punya kartu untuk melepasnya. */
  onRemove?: () => void;
};

type FluencyAccordionProps = {
  items: FluencyItem[];
  openKey: string | null;
  onOpenChange: (key: string | null) => void;
};

// Tingkat kelancaran dilipat per bahasa supaya daftar tidak memanjang; satu bahasa terbuka dalam satu waktu.
export function FluencyAccordion({
  items,
  openKey,
  onOpenChange,
}: FluencyAccordionProps) {
  if (items.length === 0) return null;
  return (
    <section className="flex flex-col gap-2">
      <div>
        <h3 className="font-heading text-lg font-extrabold">
          {text.fluencyHeading}
        </h3>
        <p className="text-sm text-muted">{text.fluencyIntro}</p>
      </div>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <FluencyAccordionItem
            key={item.key}
            item={item}
            isOpen={item.key === openKey}
            onToggle={() =>
              onOpenChange(item.key === openKey ? null : item.key)
            }
          />
        ))}
      </ul>
    </section>
  );
}

type FluencyAccordionItemProps = {
  item: FluencyItem;
  isOpen: boolean;
  onToggle: () => void;
};

function FluencyAccordionItem({
  item,
  isOpen,
  onToggle,
}: FluencyAccordionItemProps) {
  const panelId = useId();
  const { languageName, fluency, onChange, onRemove } = item;

  return (
    <li className="overflow-hidden rounded-2xl border-[1.5px] border-border-deco bg-card">
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex min-h-14 flex-1 cursor-pointer items-center gap-3 px-4 text-left hover:bg-surface"
        >
          <span className="flex-1 font-heading text-lg font-extrabold">
            {languageName}
          </span>
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-page">
            {text.fluency[fluency]}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`size-5 shrink-0 text-muted transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
        {onRemove && (
          <button
            type="button"
            aria-label={text.otherRemove(languageName)}
            onClick={onRemove}
            className="mr-2 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-highlight hover:text-heading"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      {isOpen && (
        <fieldset
          id={panelId}
          className="grid grid-cols-3 gap-2 px-3 pb-3 motion-safe:animate-step-in-forward"
        >
          <legend className="sr-only">{text.fluencyLabel(languageName)}</legend>
          {FLUENCY_LEVELS.map((level) => (
            <label
              key={level}
              className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-transparent bg-surface px-2 py-2 text-center hover:bg-highlight has-checked:border-primary has-checked:bg-primary has-checked:text-page has-focus-visible:outline-3 has-focus-visible:outline-gold"
            >
              <input
                type="radio"
                name={`fluency-${item.key}`}
                value={level}
                checked={fluency === level}
                onChange={() => onChange(level)}
                className="sr-only"
              />
              <span className="text-sm font-bold">{text.fluency[level]}</span>
              <span className="text-[11px] leading-tight opacity-80">
                {text.fluencyHints[level]}
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </li>
  );
}
