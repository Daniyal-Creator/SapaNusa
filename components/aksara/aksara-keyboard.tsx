"use client";

import { Delete, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import type { AksaraKey, AksaraKeyGroup } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { aksaraTextProps } from "./aksara-text";

const text = UI_TEXT.aksara.keyboard;
const SPACE = " ";

const KEY_CLASSES =
  "flex min-h-15 flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-border-deco bg-card px-1 pt-1 pb-0.5 text-heading shadow-card transition duration-100 ease-out hover:-translate-y-0.5 hover:bg-page active:translate-y-0.5 active:bg-highlight active:shadow-none lg:min-h-12";
const ACTION_KEY_CLASSES =
  "flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-accent-brown bg-surface-strong px-4 text-sm font-bold text-primary shadow-card transition duration-100 ease-out hover:bg-highlight active:translate-y-0.5 active:shadow-none lg:min-h-10";

type KeyboardLayout = "docked" | "embedded";

// "docked" menempel di bawah layar seperti keyboard HP. "embedded" ada di dalam kartu atau modal di desktop
// dan menyesuaikan lebarnya; di HP dan tablet ia muncul dari bawah layar, jadi bentuknya sama dengan "docked".
const LAYOUT_CLASSES: Record<
  KeyboardLayout,
  { frame: string; grid: string; counter: string }
> = {
  docked: {
    frame: "rounded-t-3xl border-b-0",
    grid: "max-h-44 grid-cols-5 sm:max-h-52 sm:grid-cols-7",
    counter: "hidden sm:inline-flex",
  },
  embedded: {
    frame: "@container rounded-t-3xl border-b-0 lg:rounded-2xl lg:border-b-2",
    grid: "max-h-44 grid-cols-5 sm:grid-cols-7 lg:max-h-40 lg:grid-cols-5 lg:@md:max-h-52 lg:@md:grid-cols-7",
    counter: "hidden sm:inline-flex lg:hidden lg:@md:inline-flex",
  },
};

type AksaraKeyboardProps = {
  layout?: KeyboardLayout;
  languageCode: LanguageCode;
  scriptName: string;
  groups: AksaraKeyGroup[];
  /** Hanya aksara yang sudah terkumpul; aksara lain sengaja tidak ditampilkan. */
  keys: AksaraKey[];
  totalKeyCount: number;
  /** Bacaan latin di bawah aksara; dimatikan saat soal agar pengguna benar-benar mengenali aksaranya. */
  showsLatinHints: boolean;
  onType: (insert: string) => void;
  onBackspace: () => void;
  /** Menutup keyboard di HP dan tablet; di desktop keyboard selalu terlihat. */
  onDone?: () => void;
};

export function AksaraKeyboard({
  layout = "docked",
  languageCode,
  scriptName,
  groups,
  keys,
  totalKeyCount,
  showsLatinHints,
  onType,
  onBackspace,
  onDone,
}: AksaraKeyboardProps) {
  const availableGroups = groups.filter((group) =>
    keys.some((key) => key.group === group),
  );
  const [selectedGroup, setSelectedGroup] = useState<AksaraKeyGroup | null>(
    null,
  );
  const activeGroup =
    selectedGroup && availableGroups.includes(selectedGroup)
      ? selectedGroup
      : availableGroups[0];
  const groupLabels = UI_TEXT.aksara.groupLabels[languageCode];
  const fontProps = aksaraTextProps(languageCode);
  const panelId = useId();
  const layoutClasses = LAYOUT_CLASSES[layout];

  return (
    <section
      aria-label={text.label(scriptName)}
      className={`relative overflow-hidden border-2 border-border-deco bg-surface ${layoutClasses.frame}`}
    >
      <div
        aria-hidden="true"
        className="ornament-kawung pointer-events-none absolute inset-0 opacity-15"
      />
      <div aria-hidden="true" className="ornament-tumpal relative opacity-70" />

      <div className="relative flex flex-col gap-3 px-3 pt-2 pb-3 sm:px-4 lg:gap-2 lg:pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label={text.groupTabs}
            className="flex gap-1.5 overflow-x-auto"
          >
            {availableGroups.map((group) => (
              <button
                key={group}
                type="button"
                role="tab"
                aria-selected={group === activeGroup}
                aria-controls={panelId}
                onClick={() => setSelectedGroup(group)}
                className="min-h-9 shrink-0 rounded-full border-[1.5px] border-border-deco bg-page px-3 text-xs font-bold text-primary transition-colors hover:bg-highlight aria-selected:border-primary aria-selected:bg-primary aria-selected:text-page"
              >
                {groupLabels[group]}
              </button>
            ))}
          </div>
          <p
            className={`${layoutClasses.counter} shrink-0 items-center gap-1 rounded-full bg-highlight px-2.5 py-1 text-[11px] font-extrabold text-primary`}
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            {text.collected(keys.length, totalKeyCount)}
          </p>
          {onDone && (
            <button
              type="button"
              onClick={onDone}
              className="min-h-9 shrink-0 rounded-full bg-primary px-4 text-xs font-bold text-page transition-colors hover:bg-primary-active lg:hidden"
            >
              {text.done}
            </button>
          )}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          className={`grid gap-2 overflow-y-auto p-0.5 ${layoutClasses.grid}`}
        >
          {keys
            .filter((key) => key.group === activeGroup)
            .map((key) => (
              <button
                key={key.id}
                type="button"
                aria-label={text.keyLabel(key.latin, key.name)}
                onClick={() => onType(key.insert)}
                className={KEY_CLASSES}
              >
                <span
                  lang={fontProps.lang}
                  className={`${fontProps.className} text-2xl leading-tight`}
                >
                  {key.display}
                </span>
                {showsLatinHints && (
                  <span className="text-[11px] font-bold text-muted">
                    {key.latin}
                  </span>
                )}
              </button>
            ))}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            onClick={() => onType(SPACE)}
            className={ACTION_KEY_CLASSES}
          >
            {text.space}
          </button>
          <button
            type="button"
            aria-label={text.backspace}
            onClick={onBackspace}
            className={ACTION_KEY_CLASSES}
          >
            <Delete className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
