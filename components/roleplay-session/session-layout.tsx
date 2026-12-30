"use client";

import { MessagesSquare, NotebookPen, PhoneOff, Timer } from "lucide-react";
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
import { LobbyLandscape } from "@/components/room/lobby-landscape";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { MusicToggle } from "@/components/ui/music-toggle";
import type { GameTourController } from "@/hooks/use-game-tour";
import type { Speaker } from "@/lib/adapters/call";
import type {
  SessionSummary,
  useRoleplaySession,
} from "@/hooks/use-roleplay-session";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { RoleplayCardPanel } from "./roleplay-card-panel";
import { TranscriptList } from "./transcript-list";
import { StageActor, type StageActorProps } from "./stage-actor";
import { WarningToast } from "./warning-toast";

const text = UI_TEXT.roleplay;
const MS_PER_SECOND = 1_000;
const SECONDS_PER_MINUTE = 60;
const LAST_MINUTE_MS = 60_000;

type RoleplaySession = ReturnType<typeof useRoleplaySession>;
type ActorInfo = Omit<StageActorProps, "side" | "line" | "languageCode">;

// Gaya tombol dan papan di atas pemandangan, sama seperti di ruang tunggu.
const GAME_PILL =
  "rounded-full border-2 border-card bg-card/95 shadow-[0_4px_0_var(--color-heading)]";
type FinishState = "idle" | "saving" | "failed";
type SessionMessage = "finished" | "warning" | "notice";
// Di HP hanya satu pesan tampil sekaligus, yang paling penting lebih dulu.
const MESSAGE_PRIORITY: SessionMessage[] = ["finished", "warning", "notice"];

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
  /** Pemain sendiri, berdiri di kiri panggung seperti di arena Adu Kosakata. */
  selfActor: ActorInfo;
  /** Lawan bicara, berdiri di kanan menghadap pemain. */
  partnerActor: ActorInfo;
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
  selfActor,
  partnerActor,
  controls,
  tour,
  onFinish,
}: SessionLayoutProps) {
  const router = useRouter();
  const [isConfirmingEnd, setIsConfirmingEnd] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [finishState, setFinishState] = useState<FinishState>("idle");
  const hasStartedFinishRef = useRef(false);
  const { minutes, seconds } = splitRemaining(session.remainingMs);
  const nextGoalIndex = session.goals.findIndex((isDone) => !isDone);
  const isAllGoalsDone = nextGoalIndex === -1;
  const activeMessages = MESSAGE_PRIORITY.filter(
    (kind) =>
      (kind === "finished" && !session.isActive) ||
      (kind === "warning" && session.activeWarning !== null) ||
      (kind === "notice" && Boolean(notice)),
  );
  const phoneMessage = activeMessages[0];
  const moreCount = Math.max(0, activeMessages.length - 1);
  const phoneOnly = (kind: SessionMessage) =>
    kind === phoneMessage ? "max-lg:order-4" : "max-lg:hidden";
  const moreLabel = moreCount > 0 && (
    <span className="block text-xs lg:hidden">
      {text.moreMessages(moreCount)}
    </span>
  );
  const latestLine = (speaker: Speaker) =>
    session.lines.findLast((line) => line.speaker === speaker)?.text ?? null;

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
    <main className="relative isolate flex h-dvh w-full flex-col overflow-hidden">
      <LobbyLandscape languageCode={languageCode} />

      <header className="flex items-center gap-2 px-3 pt-3 lg:gap-3 lg:px-8 lg:pt-6">
        <p
          role="timer"
          aria-label={text.timer(minutes, seconds)}
          className={`flex min-h-11 shrink-0 items-center gap-1 rounded-full border-2 border-card px-3 font-heading text-base font-extrabold text-page tabular-nums shadow-[0_4px_0_var(--color-heading)] sm:gap-1.5 sm:px-3.5 sm:text-lg lg:min-h-12 lg:px-4 lg:text-xl ${session.remainingMs <= LAST_MINUTE_MS ? "bg-danger motion-safe:animate-pulse" : "bg-primary"}`}
        >
          <Timer className="size-4 lg:size-5" />
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </p>
        <div className="flex min-h-11 min-w-0 flex-1 flex-col justify-center max-sm:sr-only rounded-2xl border-2 border-card bg-card/95 px-3 py-1 shadow-[0_4px_0_var(--color-heading)] lg:flex-none lg:px-4 lg:py-1.5">
          <h1 className="truncate text-sm leading-tight sm:text-base lg:text-lg">
            {title}
          </h1>
          <p className="truncate text-xs font-bold text-muted">
            {text.context(LANGUAGE_NAMES[languageCode], level)}
          </p>
        </div>
        <div className="flex-1 sm:hidden lg:block" />
        <MusicToggle className="size-11! border-2! border-card! bg-card/95! text-heading! shadow-[0_4px_0_var(--color-heading)] lg:size-12!" />
        <button
          type="button"
          onClick={() => setIsHistoryOpen(true)}
          aria-label={text.history}
          title={text.history}
          className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-xs font-extrabold text-primary transition hover:bg-highlight active:translate-y-0.5 active:shadow-none lg:min-h-12 lg:px-4 lg:text-sm ${GAME_PILL}`}
        >
          <MessagesSquare aria-hidden="true" className="size-4 shrink-0" />
          <span className="max-lg:sr-only">{text.history}</span>
        </button>
        <p
          aria-live="polite"
          title={text.correctionsHint}
          className={`flex min-h-11 shrink-0 items-center gap-1 px-3 text-xs font-extrabold lg:min-h-12 lg:px-4 lg:text-sm ${GAME_PILL}`}
        >
          <NotebookPen aria-hidden="true" className="size-4" />
          <span className="max-sm:sr-only">
            {text.corrections(session.correctionCount)}
          </span>
          <span aria-hidden="true" className="sm:hidden">
            {session.correctionCount}
          </span>
        </p>
        <GameTourButton
          onClick={tour.replay}
          isCompactOnMobile
          className="border-solid! border-card! bg-card/95! shadow-[0_4px_0_var(--color-heading)] lg:min-h-12 lg:text-sm"
        />
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 pt-2.5 pb-3 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-6 lg:px-8 lg:pt-4 lg:pb-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <section
          aria-label={text.stageLabel}
          className="flex min-h-56 flex-1 flex-col items-center max-lg:order-3"
        >
          <p className="mx-3 max-w-md rounded-full bg-heading/75 px-3.5 py-1.5 text-center text-xs font-bold text-page lg:mt-1 lg:text-sm">
            {transcriptIntro}
          </p>
          <div
            data-guide-target="session-transcript"
            className="mt-auto flex w-full items-end justify-center gap-3 px-3 pb-3 sm:gap-12 lg:gap-20 lg:pb-[3vh]"
          >
            <StageActor
              side="left"
              line={latestLine("self")}
              languageCode={languageCode}
              {...selfActor}
            />
            <StageActor
              side="right"
              line={latestLine("partner")}
              languageCode={languageCode}
              {...partnerActor}
            />
          </div>
        </section>

        {/* Di HP isi kolom ini disusun ulang (contents + order): kartu di atas panggung, satu pesan dan tombol di bawah. */}
        <aside className="contents lg:flex lg:min-h-0 lg:shrink-0 lg:flex-col lg:gap-3">
          {/* Di HP kartu jadi laci: tempatnya setinggi judul kartu, dan saat dibuka kartu memanjang ke bawah menutupi panggung. */}
          <div className="relative mx-3 h-15 shrink-0 max-lg:order-1 lg:mx-0 lg:flex lg:h-auto lg:min-h-0 lg:shrink lg:flex-col">
            <RoleplayCardPanel card={card} completedGoals={session.goals} />
          </div>
          {isAllGoalsDone && (
            <p className="border-2 border-card bg-success font-bold text-page shadow-[0_4px_0_var(--color-heading)] max-lg:order-2 max-lg:mx-auto max-lg:rounded-full max-lg:px-3.5 max-lg:py-1 max-lg:text-xs lg:rounded-2xl lg:px-3 lg:py-2.5 lg:text-sm">
              <span className="lg:hidden">{text.allGoalsDoneShort}</span>
              <span className="max-lg:hidden">{text.allGoalsDone}</span>
            </p>
          )}
          {notice && (
            <p
              role="alert"
              className={`rounded-2xl border-2 border-card bg-card/95 px-3 py-2 text-sm font-bold text-danger shadow-[0_4px_0_var(--color-heading)] max-lg:mx-3 ${phoneOnly("notice")}`}
            >
              {notice}
              {phoneMessage === "notice" && moreLabel}
            </p>
          )}
          {session.activeWarning && (
            <div className={`max-lg:mx-3 ${phoneOnly("warning")}`}>
              <WarningToast
                kind={session.activeWarning}
                count={session.warningCount}
                example={card.exampleLines[Math.max(0, nextGoalIndex)]}
                topicHint={session.topicHint}
                languageCode={languageCode}
                moreCount={phoneMessage === "warning" ? moreCount : 0}
                onDismiss={session.dismissWarning}
              />
            </div>
          )}
          {!session.isActive && (
            <p
              role="status"
              className={`rounded-2xl border-2 border-card bg-highlight px-3 py-2.5 text-center text-sm font-bold shadow-[0_4px_0_var(--color-heading)] max-lg:mx-3 ${phoneOnly("finished")}`}
            >
              {session.status !== "active" && text.finished[session.status]}{" "}
              {finishState === "failed"
                ? text.finished.failed
                : text.finished.preparing}
              {phoneMessage === "finished" && moreLabel}
            </p>
          )}

          <footer className="flex flex-wrap items-center gap-3 rounded-3xl border-2 border-card bg-card/95 p-3 shadow-[0_4px_0_var(--color-heading)] max-lg:order-5 max-lg:mx-3 lg:mt-auto">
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
                className="flex min-h-13 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-danger font-extrabold text-page shadow-[0_4px_0_var(--color-danger-dark)] transition hover:brightness-90 active:translate-y-0.5 active:shadow-none disabled:cursor-default disabled:opacity-60"
              >
                <PhoneOff className="size-5" />
                {text.controls.end}
              </button>
            )}
          </footer>
        </aside>
      </div>

      <Dialog
        open={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title={text.history}
      >
        <div className="flex max-h-[60dvh] min-h-0 flex-col">
          <TranscriptList
            lines={session.lines}
            partnerName={partnerName}
            languageCode={languageCode}
            intro={transcriptIntro}
          />
        </div>
      </Dialog>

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
