import { Bot, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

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
}: LobbyActionsProps) {
  const status = getStatusText({ isSelfReady, hasBot, hasFriend, canAddBot });

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col items-center gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:inset-x-auto lg:right-8 lg:bottom-8 lg:w-56 xl:w-64 lg:items-stretch lg:p-0">
      {status && (
        <p
          role="status"
          className="rounded-full bg-card/90 px-4 py-1.5 text-center text-sm font-semibold text-muted shadow-card"
        >
          {status}
        </p>
      )}
      <div className="flex w-full gap-3 lg:flex-col">
        <div data-guide-target="room-alternative" className="flex flex-1">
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
        <Button
          data-guide-target="room-ready"
          variant={isSelfReady ? "secondary" : "cta"}
          className={`flex-1 lg:min-h-16 lg:text-xl ${GAME_BUTTON_CLASS}`}
          onClick={onToggleReady}
        >
          {isSelfReady ? text.cancelReady : text.markReady}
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
}: Omit<LobbyActionsProps, "onToggleReady" | "onAddBot" | "onRemoveBot">) {
  if (isSelfReady && hasBot) return text.startingWithBot;
  if (isSelfReady) return text.waitingForOpponent;
  if (!canAddBot && !hasFriend) return text.hostOnlyBot;
  return null;
}
