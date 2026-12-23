import { Bot, UserMinus } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import { gateEntranceClass } from "./gate-entrance";

const text = UI_TEXT.room;

// Tombol tebal ala game yang melayang langsung di atas pemandangan, tanpa panel.
const GAME_BUTTON_CLASS =
  "min-h-14 px-5! text-base shadow-[0_6px_0_var(--color-heading)] lg:w-full";

type LobbyActionsProps = {
  isSelfReady: boolean;
  hasBot: boolean;
  hasFriend: boolean;
  canAddBot: boolean;
  onToggleReady: () => void;
  onAddBot: () => void;
  onRemoveBot: () => void;
  /** Ruang Peran: tombol Bahasa dan Mode di atas tombol Siap, menggantikan Tambah bot. */
  controls?: ReactNode;
  /** Tombol Siap dengan aksi sendiri, misalnya mulai dan batal mencari partner acak. */
  ready?: { label: string; isActive: boolean; onClick: () => void };
  /** Pesan status pengganti; undefined memakai pesan bawaan. */
  status?: string | null;
};

// Menempel di bawah layar HP; di layar lebar bertumpuk di pojok kanan bawah seperti tombol mulai di lobi game.
export function LobbyActions({
  isSelfReady,
  hasBot,
  hasFriend,
  canAddBot,
  onToggleReady,
  onAddBot,
  onRemoveBot,
  controls,
  ready,
  status: customStatus,
}: LobbyActionsProps) {
  const status =
    customStatus === undefined
      ? getStatusText({ isSelfReady, hasBot, hasFriend, canAddBot, controls })
      : customStatus;
  const isReadyActive = ready?.isActive ?? isSelfReady;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:inset-x-auto lg:right-8 lg:bottom-8 lg:items-stretch lg:p-0 ${controls ? "lg:w-64 xl:w-72" : "lg:w-56 xl:w-64"}`}
    >
      {status && (
        <p
          role="status"
          className={`${gateEntranceClass("addBot")} rounded-full bg-card/90 px-4 py-1.5 text-center text-sm font-semibold text-muted shadow-card`}
        >
          {status}
        </p>
      )}
      {controls && (
        <div className={`w-full ${gateEntranceClass("addBot")}`}>
          {controls}
        </div>
      )}
      <div className="flex w-full gap-3 lg:flex-col">
        {!controls && (
          <div
            data-guide-target="room-alternative"
            className={`flex flex-1 ${gateEntranceClass("addBot")}`}
          >
            {hasBot ? (
              <Button
                variant="secondary"
                className={`flex-1 ${GAME_BUTTON_CLASS}`}
                onClick={onRemoveBot}
              >
                <UserMinus className="size-5" />
                {text.removeBot}
              </Button>
            ) : (
              <Button
                variant="gold"
                className={`flex-1 ${GAME_BUTTON_CLASS}`}
                disabled={!canAddBot || hasFriend}
                onClick={onAddBot}
              >
                <Bot className="size-5" />
                {text.addBot}
              </Button>
            )}
          </div>
        )}
        <Button
          data-guide-target="room-ready"
          variant={isReadyActive ? "secondary" : "cta"}
          className={`flex-1 lg:min-h-16 lg:text-xl ${GAME_BUTTON_CLASS} ${gateEntranceClass("ready")}`}
          onClick={ready?.onClick ?? onToggleReady}
        >
          {ready?.label ?? (isSelfReady ? text.cancelReady : text.markReady)}
        </Button>
      </div>
    </div>
  );
}

function getStatusText({
  isSelfReady,
  hasBot,
  hasFriend,
  canAddBot,
  controls,
}: Pick<
  LobbyActionsProps,
  "isSelfReady" | "hasBot" | "hasFriend" | "canAddBot" | "controls"
>) {
  if (isSelfReady && hasBot) return text.startingWithBot;
  if (isSelfReady) return text.waitingForOpponent;
  if (!controls && !canAddBot && !hasFriend) return text.hostOnlyBot;
  return null;
}
