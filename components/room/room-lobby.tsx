"use client";

import { Check, Copy, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import type { LobbyMember } from "@/lib/adapters/realtime";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.room;

type RoomLobbyProps = {
  roomCode: string;
  invitePath: string;
  selfName: string;
  isSelfReady: boolean;
  opponent: LobbyMember | null;
  onToggleReady: () => void;
  // Jalan keluar bila teman tidak datang: Bot Latihan atau Mode Latihan Solo.
  alternative: ReactNode;
  /** Tombol Ajak Teman; hanya untuk pembuat Room yang masih menunggu pemain kedua. */
  invite?: ReactNode;
};

export function RoomLobby({
  roomCode,
  invitePath,
  selfName,
  isSelfReady,
  opponent,
  onToggleReady,
  alternative,
  invite,
}: RoomLobbyProps) {
  const { message, copy } = useClipboardCopy(text.copyFailed);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 py-8">
      <h1 className="text-center">
        <Ribbon size="large">{text.heading}</Ribbon>
      </h1>

      <section className="card flex flex-col items-center gap-3 p-5 text-center">
        <h2 className="text-sm font-bold text-muted">{text.codeLabel}</h2>
        <p className="font-heading text-5xl font-extrabold tracking-[0.2em]">
          {roomCode}
        </p>
        <p className="text-sm text-muted">{text.shareHint}</p>
        <div className="flex w-full flex-wrap justify-center gap-2">
          {!opponent && invite}
          <Button
            variant="secondary"
            className="min-h-11 px-4 text-sm"
            onClick={() => copy(roomCode, text.codeCopied)}
          >
            <Copy className="size-4" />
            {text.copyCode}
          </Button>
          <Button
            variant="secondary"
            className="min-h-11 px-4 text-sm"
            onClick={() =>
              copy(`${window.location.origin}${invitePath}`, text.linkCopied)
            }
          >
            <Link2 className="size-4" />
            {text.copyLink}
          </Button>
        </div>
        <div className="mt-1 w-full rounded-2xl border border-border-deco/60 bg-surface px-3.5 py-3 text-left">
          <p className="font-heading text-xs font-extrabold tracking-wide text-heading uppercase">
            {text.stepsHeading}
          </p>
          <ol className="mt-2 flex flex-col gap-1.5 text-xs text-muted">
            {text.steps.map((step, index) => (
              <li key={step} className="flex items-start gap-2">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-highlight font-heading text-[0.7rem] font-extrabold text-heading">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="card flex flex-col gap-3 p-5">
        <h2 className="text-xl">{text.playersHeading}</h2>
        <ul aria-live="polite" className="flex flex-col gap-2">
          <PlayerRow name={text.you(selfName)} isReady={isSelfReady} />
          {opponent ? (
            <PlayerRow name={opponent.name} isReady={opponent.isReady} />
          ) : (
            <li className="rounded-2xl border-2 border-dashed border-border-deco px-4 py-3 text-sm font-semibold text-muted motion-safe:animate-pulse">
              {text.waitingForFriend}
            </li>
          )}
        </ul>
        <Button
          variant={isSelfReady ? "secondary" : "primary"}
          onClick={onToggleReady}
        >
          {isSelfReady ? text.cancelReady : text.markReady}
        </Button>
        {isSelfReady && (
          <p role="status" className="text-center text-sm text-muted">
            {text.waitingForOpponent}
          </p>
        )}
      </section>

      <section className="flex flex-col items-center gap-2 text-center">
        {alternative}
      </section>
      <Toast message={message} />
    </main>
  );
}

function PlayerRow({ name, isReady }: { name: string; isReady: boolean }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 font-bold">
      {name}
      <ReadyBadge isReady={isReady}>
        {isReady ? text.ready : text.notReady}
      </ReadyBadge>
    </li>
  );
}

function ReadyBadge({
  isReady,
  children,
}: {
  isReady: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${isReady ? "bg-success-tint text-success" : "bg-surface-strong text-muted"}`}
    >
      {isReady && <Check className="size-3.5" />}
      {children}
    </span>
  );
}
