"use client";

import {
  ChevronLeft,
  ChevronRight,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Keris } from "@/components/duel/keris";
import { NusaFace } from "@/components/nusa/nusa-face";
import type { NusaFaceMood, NusaOutfit } from "@/components/nusa/rigs";
import { buttonClassName } from "@/components/ui/button";
import {
  PAPER_EDGE_SHADOW_CLASSES,
  PaperCorners,
  PaperCurls,
  PaperOrnament,
  PaperWaves,
  ScrollRoll,
  UNROLLED_PAPER_WIDTH_CLASSES,
} from "@/components/ui/paper-scroll";
import { getPage } from "@/lib/pagination";
import type {
  PlayHistoryEntry,
  PlayHistoryGame,
  PlayOutcome,
} from "@/lib/play-history";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.profile;
const ENTRIES_PER_PAGE = 6;

const OUTCOME_TEXT_CLASSES: Record<PlayOutcome, string> = {
  win: "text-success",
  lose: "text-danger",
  finished: "text-heading",
};

const OUTCOME_FACES: Partial<
  Record<PlayOutcome, { mood: NusaFaceMood; ringClassName: string }>
> = {
  win: { mood: "happy", ringClassName: "ring-success/60" },
  lose: { mood: "sad", ringClassName: "ring-danger/60" },
};

const GAME_ICON_CLASS = "size-7 shrink-0 text-primary short-desktop:size-5";

type PlayHistoryScrollProps = {
  history: PlayHistoryEntry[];
  outfit: NusaOutfit;
};

/** Jeda sebelum gulungan membuka, supaya keadaan tergulung sempat terlihat dan animasinya terasa. */
const UNROLL_DELAY_MS = 150;

// Riwayat main selalu terbuka: setiap kali profil dibuka, gulungan membuka sekali dengan animasi dan tidak bisa digulung lagi.
export function PlayHistoryScroll({ history, outfit }: PlayHistoryScrollProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const page = getPage(history, pageIndex, ENTRIES_PER_PAGE);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsOpen(true), UNROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative drop-shadow-[0_6px_6px_rgb(124_67_24/0.25)]">
      <div className="relative z-20">
        <ScrollRoll castShadow="down" />
      </div>

      <div
        inert={!isOpen}
        className={`-my-2 grid short-desktop:-my-1.5 ${UNROLLED_PAPER_WIDTH_CLASSES} transition-[grid-template-rows] duration-700 ease-(--ease-standard) motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="relative min-h-0 overflow-hidden">
          <div
            className={`relative isolate border-x-2 border-bronze-light bg-linear-to-r from-surface-strong via-card to-surface-strong px-5 pt-5 pb-5 ${PAPER_EDGE_SHADOW_CLASSES} transition-opacity duration-300 motion-reduce:transition-none short-desktop:px-4 short-desktop:pt-9 short-desktop:pb-9 ${
              isOpen ? "opacity-100 delay-300" : "opacity-0"
            }`}
          >
            <PaperWaves />
            <PaperCorners />
            <PaperOrnament />
            {history.length === 0 ? (
              <EmptyHistory />
            ) : (
              <>
                <ul className="h-78 divide-y-[1.5px] divide-bronze-light/70 short-desktop:h-54">
                  {page.items.map((entry) => (
                    <HistoryRow key={entry.id} entry={entry} outfit={outfit} />
                  ))}
                </ul>
                <HistoryPagination
                  pageIndex={page.pageIndex}
                  pageCount={page.pageCount}
                  summary={text.historyRange(
                    page.firstItemNumber,
                    page.lastItemNumber,
                    history.length,
                  )}
                  onSelectPage={setPageIndex}
                />
              </>
            )}
          </div>
          <PaperCurls />
        </div>
      </div>

      <div className="relative z-10">
        <ScrollRoll castShadow="up" />
      </div>
    </div>
  );
}

type HistoryRowProps = {
  entry: PlayHistoryEntry;
  outfit: NusaOutfit;
};

function HistoryRow({ entry, outfit }: HistoryRowProps) {
  const face = OUTCOME_FACES[entry.outcome];

  return (
    <li className="flex h-13 items-center gap-3 px-1 short-desktop:h-9 short-desktop:gap-2">
      <GameIcon game={entry.game} />
      <div className="flex min-w-0 flex-1 flex-col short-desktop:flex-row short-desktop:items-baseline short-desktop:gap-2">
        <b className="truncate text-sm short-desktop:text-[0.8rem]">
          {entry.title}
        </b>
        <span className="shrink-0 text-xs text-muted short-desktop:text-[0.7rem]">
          {entry.playedAt}
        </span>
      </div>
      {face && (
        <NusaFace
          outfit={outfit}
          mood={face.mood}
          className={`size-9 bg-surface ring-2 short-desktop:size-6 ${face.ringClassName}`}
        />
      )}
      <div className="flex shrink-0 flex-col items-end text-xs font-extrabold sm:flex-row sm:items-center sm:gap-2 sm:text-sm short-desktop:text-xs">
        <span className={OUTCOME_TEXT_CLASSES[entry.outcome]}>
          {entry.result}
        </span>
        <span aria-hidden="true" className="hidden text-border-deco sm:inline">
          |
        </span>
        <span className="text-accent-brown">{UI_TEXT.xpReward(entry.xp)}</span>
      </div>
    </li>
  );
}

function GameIcon({ game }: { game: PlayHistoryGame }) {
  switch (game) {
    case "duel":
      return <CrossedKeris />;
    case "roleplay":
      return <MessagesSquare aria-hidden="true" className={GAME_ICON_CLASS} />;
    case "ai-practice":
      return <Sparkles aria-hidden="true" className={GAME_ICON_CLASS} />;
  }
}

function CrossedKeris() {
  return (
    <span aria-hidden="true" className={`relative ${GAME_ICON_CLASS}`}>
      <Keris className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2 rotate-45" />
      <Keris className="absolute inset-x-0 top-1/2 w-full -translate-y-1/2 -rotate-45 -scale-x-100" />
    </span>
  );
}

type HistoryPaginationProps = {
  pageIndex: number;
  pageCount: number;
  summary: string;
  onSelectPage: (pageIndex: number) => void;
};

function HistoryPagination({
  pageIndex,
  pageCount,
  summary,
  onSelectPage,
}: HistoryPaginationProps) {
  const pageIndexes = Array.from({ length: pageCount }, (_, index) => index);

  return (
    <div className="flex h-11 items-center justify-center gap-2 border-t-[1.5px] border-bronze-light/80 px-6 sm:justify-between short-desktop:h-10 short-desktop:px-4">
      <p className="hidden shrink-0 text-xs text-muted sm:block short-desktop:text-[0.7rem]">
        {summary}
      </p>
      {pageCount > 1 && (
        <nav aria-label={text.historyPagination} className="flex gap-1">
          <PageButton
            label={text.historyPreviousPage}
            isDisabled={pageIndex === 0}
            onClick={() => onSelectPage(pageIndex - 1)}
          >
            <ChevronLeft className="size-4" />
          </PageButton>
          {pageIndexes.map((index) => (
            <PageButton
              key={index}
              label={text.historyPage(index + 1)}
              isCurrent={index === pageIndex}
              onClick={() => onSelectPage(index)}
            >
              {index + 1}
            </PageButton>
          ))}
          <PageButton
            label={text.historyNextPage}
            isDisabled={pageIndex === pageCount - 1}
            onClick={() => onSelectPage(pageIndex + 1)}
          >
            <ChevronRight className="size-4" />
          </PageButton>
        </nav>
      )}
    </div>
  );
}

type PageButtonProps = {
  label: string;
  isCurrent?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function PageButton({
  label,
  isCurrent = false,
  isDisabled = false,
  onClick,
  children,
}: PageButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={isCurrent ? "page" : undefined}
      disabled={isDisabled}
      onClick={onClick}
      className="flex size-7 cursor-pointer items-center justify-center rounded-lg border-[1.5px] border-border-deco bg-card text-xs font-extrabold text-primary transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40 aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-page short-desktop:size-6"
    >
      {children}
    </button>
  );
}

function EmptyHistory() {
  return (
    <div className="flex h-78 flex-col items-center justify-center gap-3 px-2 text-center short-desktop:h-54 short-desktop:gap-2">
      <p className="text-sm text-muted short-desktop:text-xs">
        {text.historyEmpty}
      </p>
      <Link href="/main" className={buttonClassName("secondary")}>
        {text.historyAction}
      </Link>
    </div>
  );
}
