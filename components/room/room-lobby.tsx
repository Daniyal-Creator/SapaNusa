"use client";

import { Bot, Check, Copy, Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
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
  onPlayBot: () => void;
};

export function RoomLobby({
  roomCode,
  invitePath,
  selfName,
  isSelfReady,
  opponent,
  onToggleReady,
  onPlayBot,
}: RoomLobbyProps) {
  const { message, showToast } = useToast();

  async function copy(value: string, successMessage: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(successMessage);
    } catch {
      showToast(text.copyFailed);
    }
  }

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
        <p className="text-sm text-muted">{text.orPracticeBot}</p>
        <Button variant="secondary" onClick={onPlayBot}>
          <Bot className="size-5" />
          {text.playBot}
        </Button>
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
