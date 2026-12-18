"use client";

import {
  ChevronLeft,
  ChevronRight,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { Keris } from "@/components/duel/keris";
import { NusaFace } from "@/components/nusa/nusa-face";
import type { NusaFaceMood, NusaOutfit } from "@/components/nusa/rigs";
import { buttonClassName } from "@/components/ui/button";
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

// Riwayat main tersimpan di gulungan yang tertutup saat halaman dibuka; gagang atas membuka dan menggulungnya lagi.
export function PlayHistoryScroll({ history, outfit }: PlayHistoryScrollProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const paperId = useId();
  const page = getPage(history, pageIndex, ENTRIES_PER_PAGE);

  return (
    // Saat tertutup, ruang di bawah gagang disisakan untuk tali yang menjuntai.
    <div
      className={`group relative drop-shadow-[0_6px_6px_rgb(124_67_24/0.25)] transition-[padding-bottom] duration-700 ease-(--ease-standard) ${
        isOpen ? "pb-0" : "pb-16"
      }`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={paperId}
        aria-label={
          isOpen ? text.historyClose : text.historyOpen(history.length)
        }
        onClick={() => setIsOpen(!isOpen)}
        // Saat tertutup, area klik diperluas ke gagang bawah dan talinya supaya seluruh gulungan bisa diklik.
        className={`relative z-20 block w-full cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary ${
          isOpen
            ? ""
            : "after:absolute after:inset-x-0 after:top-0 after:h-32 short-desktop:after:h-24"
        }`}
      >
        <ScrollRoll />
      </button>

      <div
        id={paperId}
        inert={!isOpen}
        className={`-my-2 mx-7 grid short-desktop:-my-1.5 short-desktop:mx-6 transition-[grid-template-rows] duration-700 ease-(--ease-standard) ${
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`relative border-x-2 border-bronze-light bg-linear-to-r from-surface-strong via-card to-surface-strong px-5 pt-5 pb-3 shadow-[inset_0_0_28px_rgb(196_127_69/0.3)] transition-opacity duration-300 short-desktop:px-4 short-desktop:pt-2.5 short-desktop:pb-1 ${
              isOpen ? "opacity-100 delay-300" : "opacity-0"
            }`}
          >
            <PaperCorners />
            <PaperOrnament />
            {history.length === 0 ? (
              <EmptyHistory />
            ) : (
              <>
                <ul className="h-78 divide-y-[1.5px] divide-bronze-light/70 short-desktop:h-42">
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
        </div>
      </div>

      {/* Saat tertutup, gagang bawah di atas tombol agar segel terlihat; klik tetap diteruskan ke tombol di bawahnya. */}
      <div
        className={`pointer-events-none relative ${isOpen ? "z-10" : "z-30"}`}
      >
        <ScrollRoll />
        <ClosedScrollPull count={history.length} isHidden={isOpen} />
      </div>
    </div>
  );
}

// Kertas yang tergulung pada batang, dengan tutup kayu berukir di kedua ujungnya.
function ScrollRoll() {
  return (
    <span className="relative block h-10 short-desktop:h-6">
      <span className="absolute inset-y-0 inset-x-5 overflow-hidden rounded-full border-2 border-bronze bg-linear-to-b from-page via-surface-strong to-bronze-light short-desktop:inset-x-4">
        <span className="absolute inset-x-6 top-1.5 h-1 rounded-full bg-page/80 short-desktop:top-1 short-desktop:h-0.5" />
        <span className="absolute inset-y-1 left-3 w-px bg-bronze/50" />
        <span className="absolute inset-y-1 left-5 w-px bg-bronze/30" />
        <span className="absolute inset-y-1 right-3 w-px bg-bronze/50" />
        <span className="absolute inset-y-1 right-5 w-px bg-bronze/30" />
        <RollBandPattern />
      </span>
      <RollEndCap className="left-0" />
      <RollEndCap className="right-0 -scale-x-100" />
    </span>
  );
}

// Deretan belah ketupat emas di tengah gulungan, seperti hiasan pada gambar acuan.
function RollBandPattern() {
  return (
    <svg
      viewBox="0 0 120 12"
      aria-hidden="true"
      className="absolute top-1/2 left-1/2 h-3 w-30 -translate-x-1/2 -translate-y-1/2 short-desktop:h-2 short-desktop:w-20"
    >
      <path d="M0 6H120" className="stroke-gold/70" strokeWidth="1" />
      {[20, 40, 60, 80, 100].map((centerX) => (
        <path
          key={centerX}
          d={`M${centerX} 0l6 6-6 6-6-6Z`}
          className="fill-gold stroke-accent-brown"
          strokeWidth="0.8"
        />
      ))}
    </svg>
  );
}

// Tutup kayu menghadap kiri; ujung kanan memakai gambar yang sama dicerminkan.
function RollEndCap({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 28 48"
      aria-hidden="true"
      preserveAspectRatio="none"
      className={`absolute inset-y-[-4px] h-[calc(100%+8px)] w-7 short-desktop:w-5 ${className}`}
    >
      <rect
        x="0"
        y="15"
        width="8"
        height="18"
        rx="3"
        className="fill-bronze-dark"
      />
      <rect
        x="6"
        y="2"
        width="12"
        height="44"
        rx="5"
        className="fill-accent-brown stroke-bronze-dark"
        strokeWidth="1.5"
      />
      <rect
        x="8"
        y="5"
        width="3"
        height="38"
        rx="1.5"
        className="fill-bronze-light/60"
      />
      <rect x="13" y="2" width="1.6" height="44" className="fill-gold" />
      <rect
        x="18"
        y="8"
        width="10"
        height="32"
        rx="2"
        className="fill-bronze stroke-bronze-dark"
        strokeWidth="1.5"
      />
      <rect x="21.5" y="8" width="1.6" height="32" className="fill-gold" />
    </svg>
  );
}

type ClosedScrollPullProps = {
  count: number;
  isHidden: boolean;
};

// Segel lilin berisi jumlah riwayat dan tali yang berayun, sebagai ajakan untuk membuka gulungan.
function ClosedScrollPull({ count, isHidden }: ClosedScrollPullProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-opacity duration-300 ${
        isHidden ? "opacity-0" : "opacity-100"
      }`}
    >
      <span className="relative z-10 flex size-10 items-center justify-center rounded-full border-2 border-danger-dark bg-radial from-danger to-danger-dark text-sm font-extrabold text-page shadow-button">
        {count}
      </span>
      <span className="-mt-1 origin-top transition-transform duration-200 group-hover:translate-y-1.5">
        <svg
          viewBox="0 0 24 56"
          className="h-16 w-7 origin-top motion-safe:animate-rope-sway"
        >
          <path
            d="M12 0C8 10 16 18 12 28C9 36 14 40 12 44"
            fill="none"
            strokeLinecap="round"
            className="stroke-bronze-dark"
            strokeWidth="4.5"
          />
          <path
            d="M12 0C8 10 16 18 12 28C9 36 14 40 12 44"
            fill="none"
            strokeLinecap="round"
            className="stroke-gold"
            strokeWidth="2.5"
          />
          <circle cx="12" cy="45" r="3.5" className="fill-accent-brown" />
          <path
            d="M8.5 47h7l2.5 9h-12Z"
            className="fill-gold stroke-bronze-dark"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <path
            d="M10 49v6M12 49v6M14 49v6"
            className="stroke-accent-brown"
            strokeWidth="0.8"
          />
        </svg>
      </span>
    </span>
  );
}

function PaperOrnament() {
  return (
    <svg
      viewBox="0 0 220 16"
      aria-hidden="true"
      className="mx-auto mb-1 h-4 w-3/5 short-desktop:hidden"
    >
      <path
        d="M8 8H84M136 8H212"
        className="stroke-border-deco"
        strokeWidth="1.2"
      />
      <path
        d="M84 8c6-6 12-6 14 0M136 8c-6-6-12-6-14 0M84 8c6 6 12 6 14 0M136 8c-6 6-12 6-14 0"
        fill="none"
        className="stroke-bronze"
        strokeWidth="1.4"
      />
      <path
        d="M110 1l7 7-7 7-7-7Z"
        className="fill-gold stroke-accent-brown"
        strokeWidth="1"
      />
      <circle cx="110" cy="8" r="1.8" className="fill-accent-brown" />
    </svg>
  );
}

const CORNER_POSITIONS = [
  "top-1.5 left-1.5",
  "top-1.5 right-1.5 -scale-x-100",
  "bottom-1.5 left-1.5 -scale-y-100",
  "right-1.5 bottom-1.5 -scale-100",
];

// Ukiran sulur di keempat sudut kertas.
function PaperCorners() {
  return CORNER_POSITIONS.map((position) => (
    <svg
      key={position}
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      className={`pointer-events-none absolute size-8 stroke-bronze short-desktop:size-5 ${position}`}
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M2 30V8a6 6 0 0 1 6-6h22" />
      <path d="M6 22c0-8 4-14 14-14" className="stroke-border-deco" />
      <path d="M8 8c4 0 6 2 6 5s-3 4-5 3-2-4 1-4" />
      <circle
        cx="8"
        cy="8"
        r="1.6"
        className="fill-gold stroke-accent-brown"
        strokeWidth="0.8"
      />
    </svg>
  ));
}

type HistoryRowProps = {
  entry: PlayHistoryEntry;
  outfit: NusaOutfit;
};

function HistoryRow({ entry, outfit }: HistoryRowProps) {
  const face = OUTCOME_FACES[entry.outcome];

  return (
    <li className="flex h-13 items-center gap-3 px-1 short-desktop:h-7 short-desktop:gap-2">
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
    <div className="flex h-11 items-center justify-center gap-2 border-t-[1.5px] border-bronze-light/80 px-6 sm:justify-between short-desktop:h-7 short-desktop:px-4">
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
    <div className="flex h-78 flex-col items-center justify-center gap-3 px-2 text-center short-desktop:h-42 short-desktop:gap-2">
      <p className="text-sm text-muted short-desktop:text-xs">
        {text.historyEmpty}
      </p>
      <Link href="/main" className={buttonClassName("secondary")}>
        {text.historyAction}
      </Link>
    </div>
  );
}
