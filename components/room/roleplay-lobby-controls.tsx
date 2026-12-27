"use client";

import {
  Check,
  ChevronDown,
  Languages,
  Lock,
  Shuffle,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { CssVariables } from "@/lib/css-variables";
import {
  ROLEPLAY_MODES,
  type RoleplayLanguageOption,
  type RoleplayMode,
} from "@/lib/game/roleplay-lobby";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./roleplay-lobby.module.css";

const text = UI_TEXT.roleplayLobby;

const MODE_ICONS = {
  matchmaking: Shuffle,
  solo: User,
  friend: Users,
} satisfies Record<RoleplayMode, unknown>;

// Tombol tebal ala game seperti Tambah bot; samar saat tidak bisa ditekan (teman yang ikut pilihan pembuat Room).
const CONTROL_CLASS =
  "group flex min-h-14 w-full cursor-pointer items-center gap-2.5 rounded-2xl border-[3px] border-card bg-card/95 px-3 text-left text-heading shadow-[0_6px_0_var(--color-heading)] transition hover:bg-highlight active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card/95 disabled:active:translate-y-0 disabled:active:shadow-[0_6px_0_var(--color-heading)]";

type RoleplayLobbyControlsProps = {
  languageCode: LanguageCode;
  languages: RoleplayLanguageOption[];
  mode: RoleplayMode;
  /** Teman yang bergabung hanya mengikuti pilihan pembuat Room. */
  canChange: boolean;
  /** Sedang mencari partner, siap, atau bahasa sedang diganti: pilihan dikunci sementara. */
  isLocked: boolean;
  onLanguageChange: (code: LanguageCode) => void;
  onModeChange: () => void;
};

// Dua tombol di atas tombol Siap: pilih bahasa (membuka pop up) dan mode main (toggle yang berganti tiap ditekan).
export function RoleplayLobbyControls({
  languageCode,
  languages,
  mode,
  canChange,
  isLocked,
  onLanguageChange,
  onModeChange,
}: RoleplayLobbyControlsProps) {
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const isDisabled = !canChange || isLocked;
  const languageName =
    languages.find(({ playableCode }) => playableCode === languageCode)?.name ??
    languageCode;
  const ModeIcon = MODE_ICONS[mode];

  return (
    <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-1">
      <button
        type="button"
        data-guide-target="roleplay-language"
        disabled={isDisabled}
        title={canChange ? undefined : text.hostOnly}
        aria-haspopup="dialog"
        onClick={() => setIsLanguageOpen(true)}
        className={CONTROL_CLASS}
      >
        <Languages
          aria-hidden="true"
          className="size-6 shrink-0 text-primary"
        />
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="text-xs font-bold tracking-wider text-muted uppercase">
            {text.languageLabel}
          </span>
          <span className="truncate font-heading text-lg font-extrabold">
            {languageName}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted"
        />
      </button>

      <button
        type="button"
        data-guide-target="roleplay-mode"
        disabled={isDisabled}
        title={canChange ? text.modeHint : text.hostOnly}
        aria-label={`${text.modeLabel}: ${text.modes[mode]}. ${text.modeHint}`}
        onClick={onModeChange}
        className={`${CONTROL_CLASS} [perspective:30rem]`}
      >
        <span
          key={`icon-${mode}`}
          className={`grid size-9 shrink-0 place-items-center rounded-full bg-gold text-heading ${styles.modeValue}`}
        >
          <ModeIcon aria-hidden="true" className="size-5" strokeWidth={2.5} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="text-xs font-bold tracking-wider text-muted uppercase">
            {text.modeLabel}
          </span>
          <span
            key={mode}
            className={`truncate font-heading text-lg font-extrabold ${styles.modeValue}`}
          >
            {text.modes[mode]}
          </span>
        </span>
        {/* Titik posisi seperti toggle di game: yang memanjang adalah mode aktif. */}
        <span aria-hidden="true" className="flex shrink-0 flex-col gap-1">
          {ROLEPLAY_MODES.map((item) => (
            <span
              key={item}
              className={`h-1.5 rounded-full ${styles.modeDot} ${item === mode ? "w-4 bg-primary" : "w-1.5 bg-border-deco"}`}
            />
          ))}
        </span>
      </button>

      <LanguageDialog
        open={isLanguageOpen}
        onClose={() => setIsLanguageOpen(false)}
        languages={languages}
        selectedCode={languageCode}
        onSelect={(code) => {
          setIsLanguageOpen(false);
          if (code !== languageCode) onLanguageChange(code);
        }}
      />
    </div>
  );
}

type LanguageDialogProps = {
  open: boolean;
  onClose: () => void;
  languages: RoleplayLanguageOption[];
  selectedCode: LanguageCode;
  onSelect: (code: LanguageCode) => void;
};

function LanguageDialog({
  open,
  onClose,
  languages,
  selectedCode,
  onSelect,
}: LanguageDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={text.languageDialogTitle}
      variant="wide"
    >
      <p className="-mt-2 text-sm text-muted">{text.languageDialogIntro}</p>
      <ul className="scrollbar-minimal grid max-h-[60dvh] grid-cols-1 gap-2.5 overflow-y-auto p-1 pr-2 sm:grid-cols-2">
        {languages.map((language, index) => {
          const { playableCode, status } = language;
          const isSelected = playableCode === selectedCode;
          const isAvailable =
            playableCode !== null && status.kind === "available";
          const style: CssVariables = { "--card-order": String(index) };
          return (
            <li
              key={language.code}
              className={styles.languageCard}
              style={style}
            >
              <button
                type="button"
                disabled={!isAvailable}
                aria-pressed={isSelected}
                onClick={() => playableCode && onSelect(playableCode)}
                className={`flex h-full w-full cursor-pointer items-start gap-3 rounded-2xl border-[2.5px] p-3 text-left transition disabled:cursor-not-allowed ${
                  isSelected
                    ? "border-primary-active bg-highlight shadow-[0_4px_0_var(--color-primary-active)]"
                    : isAvailable
                      ? "border-border-deco bg-surface shadow-[0_4px_0_var(--color-border-deco)] hover:-translate-y-0.5 hover:border-primary active:translate-y-0.5 active:shadow-none"
                      : "border-border-deco/60 bg-surface-strong/60 opacity-60"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-11 shrink-0 place-items-center rounded-full font-heading text-lg font-extrabold ${isAvailable || isSelected ? "bg-gold text-heading" : "bg-surface-strong text-muted"}`}
                >
                  {isAvailable || isSelected ? (
                    language.name.charAt(0)
                  ) : (
                    <Lock className="size-5" />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 font-heading text-lg font-extrabold">
                    {language.name}
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs text-page">
                        <Check
                          aria-hidden="true"
                          className="size-3"
                          strokeWidth={3}
                        />
                        {text.languageSelected}
                      </span>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted">
                    {language.area}
                  </span>
                  <span className="text-xs font-bold">
                    {getStatusLabel(language)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Dialog>
  );
}

function getStatusLabel({ status }: RoleplayLanguageOption): string {
  switch (status.kind) {
    case "available":
      return text.languageLevel(status.level);
    case "locked":
      return text.languageLocked(status.requiredLessons);
    case "not-learning":
      return text.languageNotLearning;
    case "soon":
      return text.languageSoon;
  }
}
