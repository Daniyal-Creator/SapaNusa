"use client";

import { Maximize2, PenLine, Sparkles } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { Dialog } from "@/components/ui/dialog";
import {
  useAksaraKeyboardToggle,
  type AksaraKeyboardToggle,
} from "@/hooks/use-aksara-keyboard-toggle";
import { joinTyped } from "@/lib/aksara/check-answer";
import { AKSARA_BOARD_PARAM } from "@/lib/aksara/routes";
import type { AksaraKey, AksaraKeyGroup } from "@/lib/aksara/types";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AksaraBoardTools } from "./aksara-board-tools";
import { AksaraKeyboardPopup } from "./aksara-keyboard-popup";
import { AksaraWritingSheet } from "./aksara-writing-sheet";

const text = UI_TEXT.aksara.board;

type AksaraBoardCardProps = {
  languageCode: LanguageCode;
  scriptName: string;
  keyboardGroups: AksaraKeyGroup[];
  /** Hanya aksara yang sudah terkumpul dari Pelajaran Aksara. */
  collectedKeys: AksaraKey[];
  totalKeyCount: number;
  isInitiallyExpanded: boolean;
};

/** Papan tulis bebas di samping jalur: bisa ditulisi langsung, atau diperbesar menjadi modal dengan tulisan yang sama. */
export function AksaraBoardCard({
  languageCode,
  scriptName,
  keyboardGroups,
  collectedKeys,
  totalKeyCount,
  isInitiallyExpanded,
}: AksaraBoardCardProps) {
  const [typed, setTyped] = useState<string[]>([]);
  const [isExpanded, setIsExpanded] = useState(isInitiallyExpanded);
  const cardKeyboard = useAksaraKeyboardToggle();
  const modalKeyboard = useAksaraKeyboardToggle();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const written = joinTyped(typed);
  const hasCollection = collectedKeys.length > 0;

  // Parameter pembuka modal dibuang saat ditutup agar memuat ulang halaman tidak membukanya lagi.
  function expand() {
    cardKeyboard.close();
    setIsExpanded(true);
  }

  function collapse() {
    modalKeyboard.close();
    setIsExpanded(false);
    if (!searchParams.has(AKSARA_BOARD_PARAM)) return;
    const params = new URLSearchParams(searchParams);
    params.delete(AKSARA_BOARD_PARAM);
    router.replace(`${pathname}?${params}`, { scroll: false });
  }

  function renderKeyboard(
    keyboard: AksaraKeyboardToggle,
    portalsOnSmallScreens: boolean,
  ) {
    return (
      <AksaraKeyboardPopup
        placement="inline"
        portalsOnSmallScreens={portalsOnSmallScreens}
        isOpen={keyboard.isOpen}
        onClose={keyboard.close}
        languageCode={languageCode}
        scriptName={scriptName}
        groups={keyboardGroups}
        keys={collectedKeys}
        totalKeyCount={totalKeyCount}
        showsLatinHints
        onType={(insert) => setTyped([...typed, insert])}
        onBackspace={() => setTyped(typed.slice(0, -1))}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={!hasCollection}
        aria-label={
          hasCollection
            ? `${text.cardTitle} (${UI_TEXT.aksara.keyboard.collected(collectedKeys.length, totalKeyCount)}) — ${text.expand}`
            : `${text.cardTitle} (${UI_TEXT.aksara.keyboard.collected(collectedKeys.length, totalKeyCount)})`
        }
        onClick={expand}
        className="hidden min-h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-border-deco bg-page/90 px-3.5 text-sm font-extrabold whitespace-nowrap text-heading shadow-card backdrop-blur-[2px] transition-colors hover:bg-highlight disabled:cursor-default disabled:opacity-70 disabled:hover:bg-page/90 lg:inline-flex"
      >
        <PenLine className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>{text.cardTitle}</span>
        <span className="rounded-full bg-highlight px-2 py-0.5 text-xs font-extrabold text-primary">
          {collectedKeys.length}/{totalKeyCount}
        </span>
        {hasCollection && (
          <Maximize2
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
        )}
      </button>

      <section className="card relative flex flex-col gap-3 overflow-hidden bg-card/95 p-4 pt-5 backdrop-blur-[2px] lg:hidden">
        <div
          aria-hidden="true"
          className="ornament-tumpal absolute inset-x-0 top-0 opacity-70"
        />
        <div className="flex flex-col gap-1">
          <h2 className="flex items-center gap-2 text-xl">
            <PenLine className="size-5 text-primary" aria-hidden="true" />
            {text.cardTitle}
          </h2>
          <p className="text-sm text-muted">{text.cardBody}</p>
          <p className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {UI_TEXT.aksara.keyboard.collected(
              collectedKeys.length,
              totalKeyCount,
            )}
          </p>
        </div>

        {hasCollection ? (
          <div className="flex flex-col gap-3">
            <AksaraWritingSheet
              languageCode={languageCode}
              written={written}
              size="compact"
              isActive={cardKeyboard.isOpen}
              onActivate={cardKeyboard.open}
            />
            <AksaraBoardTools
              written={written}
              onClear={() => setTyped([])}
              showsCopy={false}
            />
            {renderKeyboard(cardKeyboard, true)}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Nusa
              outfit={languageCode}
              mood="think"
              className="w-16 shrink-0"
            />
            <p className="text-sm text-muted">{text.emptyCollection}</p>
          </div>
        )}
      </section>

      <Dialog
        open={isExpanded}
        onClose={collapse}
        title={text.heading(scriptName)}
        variant="wide"
      >
        <AksaraWritingSheet
          languageCode={languageCode}
          written={written}
          size="large"
          isActive={modalKeyboard.isOpen}
          onActivate={modalKeyboard.open}
        />
        <AksaraBoardTools
          written={written}
          onClear={() => setTyped([])}
          showsCopy
        />
        {renderKeyboard(modalKeyboard, false)}
      </Dialog>
    </>
  );
}
