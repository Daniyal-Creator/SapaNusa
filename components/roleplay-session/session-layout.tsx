"use client";

import { NotebookPen, PhoneOff, Timer } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { GameTourController } from "@/hooks/use-game-tour";
import type {
  SessionSummary,
  useRoleplaySession,
} from "@/hooks/use-roleplay-session";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { RoleplayCardPanel } from "./roleplay-card-panel";
import { TranscriptList } from "./transcript-list";
import { WarningToast } from "./warning-toast";

const text = UI_TEXT.roleplay;
const MS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;
const LAST_MINUTE_MS = 60_000;

type RoleplaySession = ReturnType<typeof useRoleplaySession>;
type FinishState = "idle" | "saving" | "failed";

type SessionLayoutProps = {
  session: RoleplaySession;
  title: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
  level: number;
  partnerName: string;
  transcriptIntro: string;
  /** Pesan masalah sambungan atau mikrofon, ditampilkan di atas kontrol. */
  notice?: string | null;
  tiles: ReactNode;
  controls: ReactNode;
  tour: GameTourController;
  /** Menyimpan hasil sesi; mengembalikan alamat Laporan Koreksi, atau null bila gagal. */
  onFinish: (summary: SessionSummary) => Promise<string | null>;
};

function splitRemaining(remainingMs: number) {
  const totalSeconds = Math.ceil(remainingMs / MS_PER_SECOND);
  return {
    minutes: Math.floor(totalSeconds / SECONDS_PER_MINUTE),
    seconds: totalSeconds % SECONDS_PER_MINUTE,
  };
}

export function SessionLayout({
  session,
  title,
  card,
  languageCode,
  level,
  partnerName,
  transcriptIntro,
  notice,
  tiles,
  controls,
  tour,
  onFinish,
}: SessionLayoutProps) {
  const router = useRouter();
  const [isConfirmingEnd, setIsConfirmingEnd] = useState(false);
  const [finishState, setFinishState] = useState<FinishState>("idle");
  const hasStartedFinishRef = useRef(false);
  const { minutes, seconds } = splitRemaining(session.remainingMs);
  const nextGoalIndex = session.goals.findIndex((isDone) => !isDone);
  const isAllGoalsDone = nextGoalIndex === -1;

  async function finish() {
    setFinishState("saving");
    const reportPath = await onFinish(session.summary);
    if (reportPath) router.replace(reportPath);
    else setFinishState("failed");
  }

  const finishOnce = useEffectEvent(() => {
    if (hasStartedFinishRef.current) return;
    hasStartedFinishRef.current = true;
    void finish();
  });

  // Sesi bisa berakhir karena waktu habis, 3 Peringatan, atau tombol Akhiri; hasilnya dikirim sekali saja.
  useEffect(() => {
    if (!session.isActive) finishOnce();
  }, [session.isActive]);

  return (
    <main className="mx-auto flex h-dvh w-full max-w-content flex-col lg:px-8 lg:py-5">
      <header className="flex items-center gap-2 border-b-2 border-border-deco bg-surface px-3 py-2.5 lg:rounded-t-3xl lg:border-2">
        <p
          role="timer"
          aria-label={text.timer(minutes, seconds)}
          className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-extrabold text-page tabular-nums ${session.remainingMs <= LAST_MINUTE_MS ? "bg-danger" : "bg-primary"}`}
        >
          <Timer className="size-4" />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </p>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg leading-tight">{title}</h1>
          <p className="text-xs font-bold text-muted">
            {text.context(LANGUAGE_NAMES[languageCode], level)}
          </p>
        </div>
        <p
          aria-live="polite"
          title={text.correctionsHint}
          className="flex shrink-0 items-center gap-1 rounded-full border-[1.5px] border-border-deco bg-card px-2.5 py-1.5 text-xs font-extrabold"
        >
          <NotebookPen className="size-3.5" />
          {text.corrections(session.correctionCount)}
        </p>
        <GameTourButton onClick={tour.replay} isCompactOnMobile />
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-5 lg:overflow-hidden lg:px-0">
        <div className="grid grid-cols-2 gap-2.5 lg:flex lg:min-h-0 lg:flex-row lg:gap-4">
          {tiles}
        </div>
        <div className="flex min-h-0 flex-col gap-3">
          <RoleplayCardPanel card={card} completedGoals={session.goals} />
          <TranscriptList
            lines={session.lines}
            partnerName={partnerName}
            languageCode={languageCode}
            intro={transcriptIntro}
          />
          {isAllGoalsDone && (
            <p className="rounded-2xl bg-success px-3 py-2.5 text-sm font-bold text-page">
              {text.allGoalsDone}
            </p>
          )}
        </div>
      </div>

      {notice && (
        <p role="alert" className="mx-3 mb-2 text-sm font-bold text-danger">
          {notice}
        </p>
      )}

      {session.activeWarning && (
        <div className="px-3 pb-2">
          <WarningToast
            kind={session.activeWarning}
            count={session.warningCount}
            example={card.exampleLines[Math.max(0, nextGoalIndex)]}
            topicHint={session.topicHint}
            languageCode={languageCode}
            onDismiss={session.dismissWarning}
          />
        </div>
      )}

      {!session.isActive && (
        <p
          role="status"
          className="mx-3 mb-2 rounded-2xl bg-highlight px-3 py-2.5 text-center text-sm font-bold"
        >
          {session.status !== "active" && text.finished[session.status]}{" "}
          {finishState === "failed"
            ? text.finished.failed
            : text.finished.preparing}
        </p>
      )}

      <footer className="flex flex-wrap items-center gap-3 border-t-2 border-border-deco bg-surface px-4 pt-3 pb-4 lg:rounded-b-3xl lg:border-2">
        {controls}
        {finishState === "failed" ? (
          <Button onClick={finish} className="flex-1">
            {text.finished.retry}
          </Button>
        ) : (
          <button
            type="button"
            data-guide-target="session-finish"
            onClick={() => setIsConfirmingEnd(true)}
            disabled={!session.isActive}
            className="flex min-h-13 flex-1 items-center justify-center gap-2 rounded-full bg-danger font-extrabold text-page shadow-[0_4px_0_var(--color-danger-dark)] hover:brightness-90 disabled:opacity-60"
          >
            <PhoneOff className="size-5" />
            {text.controls.end}
          </button>
        )}
      </footer>

      <Dialog
        open={isConfirmingEnd}
        onClose={() => setIsConfirmingEnd(false)}
        title={text.endDialog.title}
      >
        <p>{text.endDialog.body}</p>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            className="flex-1 px-4"
            onClick={() => {
              setIsConfirmingEnd(false);
              session.end();
            }}
          >
            {text.endDialog.confirm}
          </Button>
          <Button
            className="flex-2 px-4"
            onClick={() => setIsConfirmingEnd(false)}
          >
            {text.endDialog.keep}
          </Button>
        </div>
      </Dialog>
      <GameTourOverlay tour={tour} outfit={languageCode} />
    </main>
  );
}
